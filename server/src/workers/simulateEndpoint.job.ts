// ============================================
// BrickForge – Simulate Endpoint Worker Job
// ============================================

import { SimulationService } from "../modules/simulation/simulation.service.js";
import { createJobQueue } from "./queue.js";

export interface SimulateEndpointJobData {
    endpointId: string;
    requestPayload: Record<string, unknown>;
}

export interface SimulateEndpointJobResult {
    simulationId: string;
    success: boolean;
    totalDurationMs: number;
}

const simulationService = new SimulationService();

async function processSimulateEndpointJob(
    data: SimulateEndpointJobData
): Promise<SimulateEndpointJobResult> {
    console.log(`[SimulateEndpointJob] Starting simulation for endpoint ${data.endpointId}`);

    const result = await simulationService.run({
        endpointId: data.endpointId,
        requestPayload: data.requestPayload,
    });

    console.log(
        `[SimulateEndpointJob] Completed — ${result.success ? "SUCCESS" : "FAILED"} in ${result.totalDurationMs}ms`
    );

    return {
        simulationId: result.id,
        success: result.success,
        totalDurationMs: result.totalDurationMs,
    };
}

export const simulateEndpointQueue = createJobQueue<SimulateEndpointJobData, SimulateEndpointJobResult>(
    "simulate-endpoint",
    processSimulateEndpointJob,
    { concurrency: Number(process.env.SIMULATION_CONCURRENCY) || 8 }
);
