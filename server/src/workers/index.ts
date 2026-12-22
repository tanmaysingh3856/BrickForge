// ============================================
// BrickForge – Workers Barrel Export
// ============================================
// Import this to bootstrap all workers + queues.

export { redisConnection } from "./redis.js";
export { QUEUE_NAMES, createJobQueue } from "./queue.js";
export { generateBrickQueue } from "./generateBrick.job.js";
export { exportEndpointQueue } from "./exportEndpoint.job.js";
export { simulateEndpointQueue } from "./simulateEndpoint.job.js";

/**
 * Graceful shutdown for all queues.
 */
export async function shutdownAllQueues() {
    const { generateBrickQueue: genQ } = await import("./generateBrick.job.js");
    const { exportEndpointQueue: expQ } = await import("./exportEndpoint.job.js");
    const { simulateEndpointQueue: simQ } = await import("./simulateEndpoint.job.js");

    await Promise.all([genQ.close(), expQ.close(), simQ.close()]);
    console.log("[Workers] All queues shut down gracefully");
}
