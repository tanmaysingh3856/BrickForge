import type { Request, Response, NextFunction } from "express";
import { SimulationService } from "./simulation.service.js";
import { simulateEndpointQueue } from "../../workers/simulateEndpoint.job.js";

const simulationService = new SimulationService();

export class SimulationController {
    async run(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await simulationService.run(req.body);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async getHistory(req: Request, res: Response, next: NextFunction) {
        try {
            const history = await simulationService.getHistory(req.params.endpointId as string);
            res.json(history);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Async path: enqueue a simulation job and return the BullMQ job id.
     * Use when the caller does not need to block the request thread.
     */
    async enqueue(req: Request, res: Response, next: NextFunction) {
        try {
            const { endpointId, requestPayload } = req.body ?? {};
            if (typeof endpointId !== "string" || !endpointId) {
                res.status(400).json({ message: "endpointId is required" });
                return;
            }
            const jobId = await simulateEndpointQueue.add({
                endpointId,
                requestPayload: (requestPayload ?? {}) as Record<string, unknown>,
            });
            res.status(202).json({ jobId, status: "queued" });
        } catch (error) {
            next(error);
        }
    }

    /**
     * Poll a queued simulation job's status. When the worker finishes
     * the persisted Simulation row is returned alongside job state.
     */
    async getJob(req: Request, res: Response, next: NextFunction) {
        try {
            const job = await simulateEndpointQueue.getJob(req.params.id as string);
            if (!job) {
                res.status(404).json({ message: "Job not found" });
                return;
            }
            const state = await job.getState();
            const returnvalue = job.returnvalue as { simulationId?: string } | undefined;
            const simulation = returnvalue?.simulationId
                ? await simulationService.getById(returnvalue.simulationId)
                : null;
            res.json({
                jobId: job.id,
                state,
                attemptsMade: job.attemptsMade,
                failedReason: job.failedReason,
                result: returnvalue ?? null,
                simulation,
            });
        } catch (error) {
            next(error);
        }
    }
}
