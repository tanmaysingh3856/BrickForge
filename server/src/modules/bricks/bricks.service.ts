import { prisma } from "../../core/prisma.js";
import { Brick, BrickType, Prisma } from "@prisma/client";
import { aiService } from "../../services/ai.service.js";
import { SimulationServiceImpl } from "../../services/simulation.service.js";
import type { BrickDefinition } from "../../core/brick-runner.js";

export class BricksService {
    /**
     * List bricks for an endpoint, ordered by index.
     */
    async list(endpointId: string): Promise<Brick[]> {
        return prisma.brick.findMany({
            where: { endpointId },
            orderBy: { orderIndex: "asc" },
        });
    }

    /**
     * Create a new brick.
     */
    async create(data: { endpointId: string; type: BrickType; intent: string; orderIndex?: number }): Promise<Brick> {
        // If orderIndex not provided, put at end
        let orderIndex = data.orderIndex;
        if (orderIndex === undefined) {
            const count = await prisma.brick.count({ where: { endpointId: data.endpointId } });
            orderIndex = count;
        }

        // Normalize type to uppercase to match Enum
        const type = (data.type as string).toUpperCase() as BrickType;

        return prisma.brick.create({
            data: {
                endpointId: data.endpointId,
                type,
                intent: data.intent,
                orderIndex,
                inputSchema: {},
                outputSchema: {},
            },
        });
    }

    /**
     * Update a brick.
     */
    async update(id: string, data: Prisma.BrickUpdateInput): Promise<Brick> {
        // Normalize type if present
        if (data.type) {
            data.type = (data.type as string).toUpperCase() as BrickType;
        }

        return prisma.brick.update({
            where: { id },
            data,
        });
    }

    /**
     * Delete a brick.
     */
    async delete(id: string): Promise<void> {
        console.log(`[BricksService] Deleting brick ${id}`);
        // Use deleteMany to avoid throwing if record not found (idempotent)
        const result = await prisma.brick.deleteMany({ where: { id } });
        if (result.count === 0) {
            console.warn(`[BricksService] Brick ${id} not found or already deleted`);
        } else {
            console.log(`[BricksService] Automatically deleted ${id}`);
        }
    }

    /**
     * Reorder bricks.
     */
    async reorder(endpointId: string, brickIds: string[]): Promise<void> {
        // Transaction not strictly needed if we just update one by one, but better for consistency.
        // Prisma transaction:
        await prisma.$transaction(
            brickIds.map((id, index) =>
                prisma.brick.update({
                    where: { id, endpointId }, // Ensure belongs to endpoint
                    data: { orderIndex: index },
                })
            )
        );
    }

    /**
     * Generate code for a brick using AI.
     * Saves a new BrickCodeVersion on each generation.
     */
    async generate(id: string): Promise<Brick> {
        const brick = await prisma.brick.findUnique({ where: { id } });
        if (!brick) throw new Error("Brick not found");

        const promptInput = {
            task: brick.intent || "No intent provided",
            inputSchema: brick.inputSchema as Record<string, unknown>,
            outputSchema: brick.outputSchema as Record<string, unknown>,
            constraints: [
                "Write valid TypeScript code that executes immediately.",
                "Access input via global variable `context.req.body`.",
                "Use `await` for all asynchronous operations. Do NOT use chained `.then()`.",
                "Use `fetch` directly for HTTP requests (node-fetch is polyfilled).",
                "Set the final output using `res.json(result)` at the end of your script.",
                "Wrap main logic in try/catch to log errors.",
                "Log output using `console.log()`.",
                "Do NOT wrap code in a function declaration unless you invoke it.",
                "Example: try { const { name } = context.req.body; console.log('Hello ' + name); res.json({ message: 'Hello ' + name }); } catch (e) { console.error(e); }",
            ],
        };

        if (brick.aiPrompt) {
            promptInput.constraints.push(brick.aiPrompt);
        }

        const result = await aiService.generate(promptInput);

        // Determine next version number
        const latestVersion = await prisma.brickCodeVersion.findFirst({
            where: { brickId: id },
            orderBy: { version: "desc" },
        });
        const nextVersion = (latestVersion?.version ?? 0) + 1;

        // Save code version for history/comparison
        await prisma.brickCodeVersion.create({
            data: {
                brickId: id,
                version: nextVersion,
                code: result.code,
                aiPrompt: brick.aiPrompt || "",
            },
        });

        return prisma.brick.update({
            where: { id },
            data: {
                generatedCode: result.code,
            },
        });
    }

    /**
     * Run a single brick in isolation with the provided request payload.
     * Used for brick-level testing (separate from full-endpoint simulation).
     */
    async testRun(id: string, requestPayload: Record<string, unknown>) {
        const brick = await prisma.brick.findUnique({ where: { id } });
        if (!brick) throw new Error("Brick not found");

        if (!brick.generatedCode) {
            return {
                brickId: id,
                success: false,
                response: null,
                statusCode: 200,
                logs: [
                    {
                        brickId: id,
                        brickType: brick.type,
                        level: "warn" as const,
                        message: "No generated code for this brick",
                        timestamp: new Date().toISOString(),
                        status: "skipped" as const,
                    },
                ],
                totalDurationMs: 0,
            };
        }

        const coreBricks: BrickDefinition[] = [
            {
                id: brick.id,
                type: brick.type,
                inputSchema: (brick.inputSchema ?? {}) as Record<string, unknown>,
                outputSchema: (brick.outputSchema ?? {}) as Record<string, unknown>,
                generatedCode: brick.generatedCode,
            },
        ];

        const start = Date.now();
        const core = new SimulationServiceImpl();
        const context = await core.simulate(coreBricks, requestPayload);
        const totalDurationMs = Date.now() - start;

        const success = context.errors.length === 0 && context.logs.every((l) => l.status !== "error");

        return {
            brickId: id,
            success,
            response: context.response,
            statusCode: context.statusCode,
            logs: context.logs,
            totalDurationMs,
        };
    }

    /**
     * Get all code versions for a brick (for history/comparison).
     */
    async getCodeVersions(brickId: string) {
        return prisma.brickCodeVersion.findMany({
            where: { brickId },
            orderBy: { version: "desc" },
        });
    }

    /**
     * Compare two specific versions of a brick's code.
     */
    async compareVersions(brickId: string, versionA: number, versionB: number) {
        const [a, b] = await Promise.all([
            prisma.brickCodeVersion.findUnique({
                where: { brickId_version: { brickId, version: versionA } },
            }),
            prisma.brickCodeVersion.findUnique({
                where: { brickId_version: { brickId, version: versionB } },
            }),
        ]);

        if (!a || !b) throw new Error("One or both versions not found");

        return {
            brickId,
            versionA: { version: a.version, code: a.code, aiPrompt: a.aiPrompt, createdAt: a.createdAt },
            versionB: { version: b.version, code: b.code, aiPrompt: b.aiPrompt, createdAt: b.createdAt },
        };
    }
}

export const bricksService = new BricksService();
