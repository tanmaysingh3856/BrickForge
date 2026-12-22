import { apiClient } from "./api";

export interface LogEntry {
    brickId: string;
    brickType: string;
    level: "info" | "error" | "warn";
    message: string;
    timestamp: string;
    durationMs?: number;
    status: "success" | "error" | "skipped";
    error?: string;
}

export interface SimulationResult {
    id: string;
    endpointId: string;
    requestPayload: unknown;
    responsePayload: unknown;
    statusCode: number;
    logs: LogEntry[];
    chainWarnings?: string[];
    success: boolean;
    totalDurationMs: number;
}

export interface SimulationHistoryItem {
    id: string;
    endpointId: string;
    requestPayload: unknown;
    responsePayload: unknown;
    logs: LogEntry[];
    success: boolean;
    totalDurationMs: number;
    createdAt: string;
}

export interface EnqueueResponse {
    jobId: string;
    status: "queued";
}

export interface SimulationJobStatus {
    jobId: string;
    state: "waiting" | "active" | "completed" | "failed" | "delayed" | "stalled" | "prioritized" | "waiting-children" | "unknown";
    attemptsMade: number;
    failedReason?: string;
    result: { simulationId: string; success: boolean; totalDurationMs: number } | null;
    simulation: {
        id: string;
        endpointId: string;
        requestPayload: unknown;
        responsePayload: unknown;
        logs: LogEntry[];
        success: boolean;
        totalDurationMs: number;
        createdAt: string;
    } | null;
}

export const simulationService = {
    run: async (endpointId: string, requestPayload: unknown): Promise<SimulationResult> => {
        return apiClient.post("/simulation/run", { endpointId, requestPayload });
    },

    enqueue: async (endpointId: string, requestPayload: unknown): Promise<EnqueueResponse> => {
        return apiClient.post("/simulation/enqueue", { endpointId, requestPayload });
    },

    getJob: async (jobId: string): Promise<SimulationJobStatus> => {
        return apiClient.get(`/simulation/job/${jobId}`);
    },

    /**
     * Poll a queued simulation job until it reaches a terminal state.
     * Returns the final job status. Throws on timeout.
     */
    pollJob: async (
        jobId: string,
        { intervalMs = 1000, timeoutMs = 60_000 }: { intervalMs?: number; timeoutMs?: number } = {}
    ): Promise<SimulationJobStatus> => {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            const status = await simulationService.getJob(jobId);
            if (status.state === "completed" || status.state === "failed") {
                return status;
            }
            await new Promise((r) => setTimeout(r, intervalMs));
        }
        throw new Error(`Simulation job ${jobId} did not finish within ${timeoutMs}ms`);
    },

    getHistory: async (endpointId: string): Promise<SimulationHistoryItem[]> => {
        return apiClient.get(`/simulation/history/${endpointId}`);
    },
};
