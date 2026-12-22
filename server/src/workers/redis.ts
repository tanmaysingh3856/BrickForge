// ============================================
// BrickForge – Redis Connection Configuration
// ============================================

import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

/**
 * Shared Redis connection for BullMQ queues.
 * Set REDIS_URL env var for production (e.g. Redis Cloud, Upstash, Railway).
 */
export const redisConnection = new IORedis(REDIS_URL, {
    maxRetriesPerRequest: null, // Required by BullMQ
    enableReadyCheck: false,
    lazyConnect: true, // Don't connect until first use
});

redisConnection.on("error", (err) => {
    console.error("[Redis] Connection error:", err.message);
});

redisConnection.on("connect", () => {
    console.log("[Redis] Connected");
});

export const redisConfig = {
    connection: redisConnection,
};
