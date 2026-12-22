// ============================================
// BrickForge – Execution Context
// ============================================

export interface ExecutionContext {
    request: Record<string, unknown>;
    response: unknown;
    statusCode: number;
    state: Record<string, unknown>;
    logs: LogEntry[];
    errors: string[];
}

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

/**
 * Create a fresh execution context for a simulation run.
 */
export function createExecutionContext(
    requestPayload: Record<string, unknown>
): ExecutionContext {
    return {
        request: requestPayload,
        response: {},
        statusCode: 200,
        state: {},
        logs: [],
        errors: [],
    };
}
