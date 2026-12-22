import type { Request, Response, NextFunction } from "express";
import { prisma } from "../core/prisma.js";
import { simulateEndpointQueue } from "../workers/simulateEndpoint.job.js";
import type { AuthRequest } from "./auth.middleware.js";

type Scope = "endpoints" | "bricks" | "generation" | "simulation" | "export";

export function requireOwnership(scope: Scope) {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userId = (req as AuthRequest).userId;
            if (!userId) return res.status(401).json({ message: "Unauthorized" });
            const segments = req.path.split("/").filter(Boolean);
            const body = req.body ?? {};
            let projectId: unknown;
            let endpointId: unknown;
            let brickId: unknown;

            if (scope === "endpoints") {
                if (segments.length === 0) projectId = req.method === "GET" ? req.query.projectId : body.projectId;
                else endpointId = segments[0];
                if (req.method === "PATCH" && ("project" in body || "projectId" in body)) {
                    return res.status(400).json({ message: "Project reassignment is not supported" });
                }
            } else if (scope === "bricks") {
                if (segments[0] === "validate") endpointId = segments[1];
                else if (segments[0] === "reorder" || segments.length === 0) endpointId = req.method === "GET" ? req.query.endpointId : body.endpointId;
                else brickId = segments[0] === "compare-versions" ? body.brickId : segments[0];
                if (req.method === "PATCH" && ("endpoint" in body || "endpointId" in body)) {
                    return res.status(400).json({ message: "Endpoint reassignment is not supported" });
                }
            } else if (scope === "generation") {
                brickId = segments[0] === "regenerate" ? segments[1] : body.brickId;
            } else if (scope === "export") {
                endpointId = segments[0];
            } else if (scope === "simulation") {
                if (segments[0] === "job") {
                    const job = await simulateEndpointQueue.getJob(segments[1]);
                    endpointId = job?.data?.endpointId;
                } else {
                    endpointId = segments[0] === "history" ? segments[1] : body.endpointId;
                }
            }

            const id = projectId ?? endpointId ?? brickId;
            if (typeof id !== "string" || !id) return res.status(400).json({ message: "Resource ID is required" });
            const owned = projectId
                ? await prisma.project.findFirst({ where: { id, userId }, select: { id: true } })
                : endpointId
                    ? await prisma.endpoint.findFirst({ where: { id, project: { userId } }, select: { id: true } })
                    : await prisma.brick.findFirst({ where: { id, endpoint: { project: { userId } } }, select: { id: true } });
            if (!owned) return res.status(404).json({ message: "Resource not found" });
            next();
        } catch (error) {
            next(error);
        }
    };
}
