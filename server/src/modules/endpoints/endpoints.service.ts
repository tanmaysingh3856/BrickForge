import { prisma } from "../../core/prisma.js";
import { Endpoint, Brick, Prisma } from "@prisma/client";

export class EndpointsService {
    async list(projectId: string): Promise<Endpoint[]> {
        return prisma.endpoint.findMany({
            where: { projectId },
            orderBy: { createdAt: "desc" },
        });
    }

    async getById(id: string): Promise<Endpoint | null> {
        return prisma.endpoint.findUnique({
            where: { id },
            include: {
                bricks: {
                    orderBy: { orderIndex: "asc" },
                },
            },
        });
    }

    async create(data: { projectId: string; method: string; route: string; description?: string }): Promise<Endpoint> {
        return prisma.endpoint.create({
            data: {
                projectId: data.projectId,
                method: data.method as any, // Cast to enum
                route: data.route,
            },
        });
    }

    async update(id: string, data: Prisma.EndpointUpdateInput): Promise<Endpoint> {
        // Auto-increment version when structural fields change
        const shouldBumpVersion = data.method || data.route;

        return prisma.endpoint.update({
            where: { id },
            data: {
                ...data,
                ...(shouldBumpVersion ? { version: { increment: 1 } } : {}),
            },
        });
    }

    async delete(id: string): Promise<void> {
        await prisma.endpoint.delete({
            where: { id },
        });
    }

    async duplicate(id: string): Promise<Endpoint> {
        const original = await prisma.endpoint.findUnique({
            where: { id },
            include: { bricks: true },
        });

        if (!original) throw new Error("Endpoint not found");

        // Create copy
        return prisma.endpoint.create({
            data: {
                projectId: original.projectId,
                method: original.method,
                route: `${original.route}-copy`,
                bricks: {
                    create: original.bricks.map((b: Brick) => ({
                        type: b.type,
                        intent: b.intent,
                        inputSchema: b.inputSchema ?? undefined,
                        outputSchema: b.outputSchema ?? undefined,
                        aiPrompt: b.aiPrompt,
                        generatedCode: b.generatedCode,
                        isLocked: b.isLocked,
                        orderIndex: b.orderIndex,
                    })),
                },
            },
        });
    }
}

export const endpointsService = new EndpointsService();
