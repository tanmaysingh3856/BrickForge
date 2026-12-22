import type { Request, Response, NextFunction } from "express";
import { redisConnection } from "../workers/redis.js";

const WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000;
const MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX) || 100;
const WINDOW_SEC = Math.ceil(WINDOW_MS / 1000);

/**
 * Redis-backed sliding-window-ish rate limiter. Counter per IP per
 * fixed window (length = WINDOW_MS). State lives in Redis so it is
 * shared across horizontally scaled API replicas.
 *
 * Rejects requests in production if Redis is unavailable.
 */
export async function rateLimiter(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    const ip = req.ip ?? "unknown";
    const now = Math.floor(Date.now() / WINDOW_MS);
    const key = `rl:${ip}:${now}`;

    try {
        const count = await redisConnection.incr(key);
        if (count === 1) {
            await redisConnection.expire(key, WINDOW_SEC);
        }

        res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
        res.setHeader("X-RateLimit-Remaining", Math.max(0, MAX_REQUESTS - count));

        if (count > MAX_REQUESTS) {
            res.status(429).json({ message: "Too many requests" });
            return;
        }

        next();
    } catch (err) {
        console.warn(
            "[RateLimiter] Redis error:",
            err instanceof Error ? err.message : err
        );
        if (process.env.NODE_ENV === "production") {
            res.status(503).json({ message: "Service temporarily unavailable" });
            return;
        }
        next();
    }
}
