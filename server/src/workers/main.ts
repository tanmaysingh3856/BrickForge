// ============================================
// BrickForge – Worker Process Entrypoint
// ============================================
// Standalone process that boots BullMQ workers only.
// Run alongside the API (Procfile / Railway service) to keep
// CPU-bound brick simulation off the request event loop.
//
// Importing the queue modules has a side effect: each module
// constructs its Queue + Worker pair on load, so the workers
// begin draining jobs immediately.

import "../config/index.js";
import { generateBrickQueue } from "./generateBrick.job.js";
import { exportEndpointQueue } from "./exportEndpoint.job.js";
import { simulateEndpointQueue } from "./simulateEndpoint.job.js";

console.log("[Worker] BrickForge worker process started");
console.log("[Worker] Active queues:", [
    "generate-brick",
    "export-endpoint",
    "simulate-endpoint",
]);

async function shutdown(signal: string) {
    console.log(`[Worker] Received ${signal}, draining queues...`);
    try {
        await Promise.all([
            generateBrickQueue.close(),
            exportEndpointQueue.close(),
            simulateEndpointQueue.close(),
        ]);
        console.log("[Worker] Clean shutdown complete");
        process.exit(0);
    } catch (err) {
        console.error("[Worker] Shutdown error:", err);
        process.exit(1);
    }
}

process.on("SIGTERM", () => void shutdown("SIGTERM"));
process.on("SIGINT", () => void shutdown("SIGINT"));
