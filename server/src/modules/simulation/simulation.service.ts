import { bricksService } from "../bricks/bricks.service.js";
import { prisma } from "../../core/prisma.js";
import { validateBrickChain, type SchemaDefinition } from "../../core/chain-validator.js";
import { SimulationServiceImpl } from "../../services/simulation.service.js";
import type { BrickDefinition } from "../../core/brick-runner.js";
import type { ExecutionContext, LogEntry } from "../../core/execution-context.js";

export class SimulationService {
    private readonly core = new SimulationServiceImpl();

    async run(data: { endpointId: string; requestPayload: Record<string, unknown> }) {
        const bricks = await bricksService.list(data.endpointId);

        const chainWarnings: string[] = [];
        const startTime = Date.now();
        const nowIso = () => new Date().toISOString();

        // Run chain validation before execution
        const validationErrors = validateBrickChain(
            bricks.map(b => ({
                id: b.id,
                inputSchema: (b.inputSchema || {}) as unknown as SchemaDefinition,
                outputSchema: (b.outputSchema || {}) as unknown as SchemaDefinition,
            }))
        );

        const chainLogs: LogEntry[] = [];
        for (const err of validationErrors) {
            chainWarnings.push(err.message);
            chainLogs.push({
                brickId: err.toBrickId,
                brickType: "CHAIN",
                level: "warn",
                message: `Chain warning: ${err.message}`,
                timestamp: nowIso(),
                status: "skipped",
            });
        }

        const coreBricks: BrickDefinition[] = bricks.map((b) => ({
            id: b.id,
            type: b.type,
            inputSchema: (b.inputSchema ?? {}) as Record<string, unknown>,
            outputSchema: (b.outputSchema ?? {}) as Record<string, unknown>,
            generatedCode: b.generatedCode ?? "",
        }));

        const context: ExecutionContext = await this.core.simulate(
            coreBricks,
            data.requestPayload
        );

        // Prepend chain warnings to returned logs
        const logs = [...chainLogs, ...context.logs];

        const success = logs.every((l) => l.status !== "error") && context.errors.length === 0;
        const totalDurationMs = Date.now() - startTime;

        // Persist simulation result to database
        const simulation = await prisma.simulation.create({
            data: {
                endpointId: data.endpointId,
                requestPayload: data.requestPayload as any,
                responsePayload: (context.response ?? {}) as any,
                logs: logs as any,
                success,
                totalDurationMs,
            },
        });

        return {
            id: simulation.id,
            endpointId: data.endpointId,
            requestPayload: data.requestPayload,
            responsePayload: context.response,
            statusCode: context.statusCode,
            logs,
            chainWarnings,
            success,
            totalDurationMs,
        };
    }

    /**
     * Get simulation history for an endpoint.
     */
    async getHistory(endpointId: string) {
        return prisma.simulation.findMany({
            where: { endpointId },
            orderBy: { createdAt: "desc" },
            take: 20,
        });
    }

    /**
     * Look up a persisted simulation by id (used by async queue polling).
     */
    async getById(id: string) {
        return prisma.simulation.findUnique({ where: { id } });
    }
}
