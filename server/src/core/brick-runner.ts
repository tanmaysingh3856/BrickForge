// ============================================
// BrickForge – Brick Runner (Core Engine)
// ============================================
// Executes bricks sequentially within an ExecutionContext,
// using a VM sandbox for code isolation.

import vm from "vm";
import ts from "typescript";
import type { ExecutionContext } from "./execution-context.js";

export interface BrickDefinition {
    id: string;
    type: string;
    inputSchema: Record<string, unknown>;
    outputSchema: Record<string, unknown>;
    generatedCode: string;
}

export interface BrickRunnerOptions {
    /**
     * Hard wall-clock timeout per brick (ms). Prevents hangs (e.g. infinite loops).
     * Note: VM `timeout` mainly covers synchronous execution; wall-clock covers async too.
     */
    brickTimeoutMs?: number;
    /**
     * Allowed module IDs for sandbox `require`.
     */
    requireAllowlist?: string[];
}

export class BrickRunner {
    /**
     * Execute a sequence of bricks within a shared context.
     * Each brick's generated code is transpiled from TS → JS and
     * executed in an isolated VM sandbox.
     */
    async run(
        bricks: BrickDefinition[],
        context: ExecutionContext,
        options: BrickRunnerOptions = {}
    ): Promise<ExecutionContext> {
        if (process.env.NODE_ENV === "production") {
            throw new Error("Code simulation is disabled in production until it runs in an isolated process");
        }
        const brickTimeoutMs = options.brickTimeoutMs ?? 3000;
        const requireAllowlist = new Set(options.requireAllowlist ?? ["node-fetch"]);

        const nowIso = () => new Date().toISOString();

        const errorToMessage = (err: unknown): string => {
            if (err instanceof Error) return err.message;
            if (typeof err === "string") return err;
            if (err && typeof err === "object") {
                const anyErr = err as { code?: unknown; name?: unknown; message?: unknown };

                if (anyErr.code === "ERR_SCRIPT_EXECUTION_TIMEOUT") {
                    return `Brick timed out after ${brickTimeoutMs}ms`;
                }

                const maybeMessage = anyErr.message;
                if (typeof maybeMessage === "string" && maybeMessage.trim().length > 0) {
                    return maybeMessage;
                }

                const maybeName = anyErr.name;
                const maybeCode = anyErr.code;
                if (typeof maybeName === "string" || typeof maybeCode === "string") {
                    return `${typeof maybeName === "string" ? maybeName : "Error"}${typeof maybeCode === "string" ? ` (${maybeCode})` : ""}`;
                }
            }
            const asString = String(err);
            if (asString && asString !== "[object Object]") {
                return asString;
            }
            try {
                const asJson = JSON.stringify(err);
                if (typeof asJson === "string" && asJson !== "{}") return asJson;
            } catch {
                // ignore
            }
            if (err && typeof err === "object") {
                try {
                    const keys = Object.keys(err as Record<string, unknown>);
                    if (keys.length > 0) return `Unknown error (keys: ${keys.join(", ")})`;
                } catch {
                    // ignore
                }
            }
            return "Unknown error (uninspectable)";
        };

        // Build VM sandbox with mock req/res and console capturing
        const sandbox = {
            req: {
                body: context.request,
                params: {},
                query: {},
                headers: {},
            },
            res: {
                status: (code: number) => {
                    sandbox.res.statusCode = code;
                    context.statusCode = code;
                    return sandbox.res;
                },
                json: (body: any) => {
                    context.response = body;
                    return sandbox.res;
                },
                send: (body: any) => {
                    context.response = body;
                    return sandbox.res;
                },
                statusCode: 200,
                body: null as any,
            },
            console: {
                log: () => {
                    // Logs are captured per-brick in the main loop
                },
                error: () => {
                    // Errors are captured per-brick in the main loop
                },
            },
            fetch: global.fetch,
            exports: {},
            module: { exports: {} },
            require: (id: string) => {
                if (requireAllowlist.has(id)) {
                    if (id === "node-fetch") return global.fetch;
                }
                throw new Error(
                    `Module '${id}' is not supported in simulation. Allowed: ${Array.from(requireAllowlist).join(", ")}`
                );
            },
            context: {} as any,
            state: context.state,
        };

        sandbox.context = sandbox;
        (sandbox as any).global = sandbox;
        vm.createContext(sandbox);

        for (const brick of bricks) {
            const startTime = Date.now();

            try {
                if (!brick.generatedCode) {
                    context.logs.push({
                        brickId: brick.id,
                        brickType: brick.type,
                        level: "warn",
                        message: "No generated code for this brick",
                        timestamp: nowIso(),
                        status: "skipped",
                        durationMs: 0,
                        error: "No generated code for this brick",
                    });
                    continue;
                }

                // Capture console output per brick
                const brickLogs: string[] = [];
                sandbox.console.log = (...args: any[]) => {
                    const message = args.map(String).join(" ");
                    brickLogs.push(message);
                    context.logs.push({
                        brickId: brick.id,
                        brickType: brick.type,
                        level: "info",
                        message,
                        timestamp: nowIso(),
                        status: "success",
                    });
                };
                sandbox.console.error = (...args: any[]) => {
                    const message = args.map(String).join(" ");
                    brickLogs.push(`[ERROR] ${message}`);
                    context.logs.push({
                        brickId: brick.id,
                        brickType: brick.type,
                        level: "error",
                        message,
                        timestamp: nowIso(),
                        status: "error",
                    });
                };

                // Transpile TypeScript to JavaScript
                const transpiled = ts.transpileModule(brick.generatedCode, {
                    compilerOptions: { module: ts.ModuleKind.CommonJS },
                });

                // Wrap in async IIFE for top-level await support
                const wrappedCode = `
                    (async () => {
                        ${transpiled.outputText}
                    })();
                `;

                const script = new vm.Script(wrappedCode, {
                    filename: `brick-${brick.id}.js`,
                });

                const execPromise = Promise.resolve(
                    script.runInContext(sandbox, { timeout: brickTimeoutMs })
                );

                const timeoutPromise = new Promise<never>((_resolve, reject) => {
                    const timer = setTimeout(() => {
                        clearTimeout(timer);
                        reject(new Error(`Brick timed out after ${brickTimeoutMs}ms`));
                    }, brickTimeoutMs);
                });

                await Promise.race([execPromise, timeoutPromise]);

                context.logs.push({
                    brickId: brick.id,
                    brickType: brick.type,
                    level: "info",
                    message: "Executed successfully",
                    timestamp: nowIso(),
                    status: "success",
                    durationMs: Date.now() - startTime,
                });
            } catch (error) {
                const errorMessage = errorToMessage(error);

                context.logs.push({
                    brickId: brick.id,
                    brickType: brick.type,
                    level: "error",
                    message: errorMessage,
                    timestamp: nowIso(),
                    status: "error",
                    durationMs: Date.now() - startTime,
                    error: errorMessage,
                });

                context.errors.push(`Brick ${brick.id} (${brick.type}): ${errorMessage}`);

                // Stop execution on error
                break;
            }
        }

        return context;
    }
}
