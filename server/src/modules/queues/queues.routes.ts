// ============================================
// BrickForge – Queue Status API
// ============================================

import { Router } from "express";
import { generateBrickQueue } from "../../workers/generateBrick.job.js";
import { exportEndpointQueue } from "../../workers/exportEndpoint.job.js";
import { simulateEndpointQueue } from "../../workers/simulateEndpoint.job.js";

export const queueRoutes = Router();

/**
 * GET /queues/status — Dashboard metrics for all queues
 */
queueRoutes.get("/status", async (_req, res, next) => {
    try {
        const [generateMetrics, exportMetrics, simulateMetrics] = await Promise.all([
            generateBrickQueue.getMetrics(),
            exportEndpointQueue.getMetrics(),
            simulateEndpointQueue.getMetrics(),
        ]);

        res.json({
            queues: {
                "generate-brick": generateMetrics,
                "export-endpoint": exportMetrics,
                "simulate-endpoint": simulateMetrics,
            },
            timestamp: new Date().toISOString(),
        });
    } catch (error) {
        next(error);
    }
});

/**
 * GET /queues/:name/jobs — Recent jobs for a specific queue
 */
queueRoutes.get("/:name/jobs", async (req, res, next) => {
    try {
        const { name } = req.params;
        const limit = parseInt(req.query.limit as string) || 10;

        let queueRef;
        switch (name) {
            case "generate-brick":
                queueRef = generateBrickQueue;
                break;
            case "export-endpoint":
                queueRef = exportEndpointQueue;
                break;
            case "simulate-endpoint":
                queueRef = simulateEndpointQueue;
                break;
            default:
                res.status(404).json({ error: `Queue "${name}" not found` });
                return;
        }

        const jobs = await queueRef.getRecentJobs(limit);
        res.json({ queue: name, ...jobs });
    } catch (error) {
        next(error);
    }
});
