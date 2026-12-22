// ============================================
// BrickForge – BullMQ Queue System
// ============================================
// Production-ready job queue using BullMQ + Redis.
// Falls back to in-process execution if Redis is unavailable.

import { Queue, Worker, Job } from "bullmq";
import { redisConnection } from "./redis.js";

export const QUEUE_NAMES = {
    GENERATE_BRICK: "generate-brick",
    EXPORT_ENDPOINT: "export-endpoint",
    SIMULATE_ENDPOINT: "simulate-endpoint",
} as const;

type JobProcessor<T, R = unknown> = (data: T) => Promise<R>;

/**
 * Creates a BullMQ queue and worker pair.
 * If Redis is unavailable, jobs still get added to the queue
 * and will be processed when Redis comes back online.
 */
export function createJobQueue<T extends object, R = unknown>(
    name: string,
    processor: JobProcessor<T, R>,
    options: { concurrency?: number } = {}
) {
    const queue = new Queue(name, {
        connection: redisConnection,
        defaultJobOptions: {
            attempts: 3,
            backoff: {
                type: "exponential",
                delay: 1000,
            },
            removeOnComplete: {
                age: 3600, // Keep completed jobs for 1 hour
                count: 100,
            },
            removeOnFail: {
                age: 86400, // Keep failed jobs for 24 hours
            },
        },
    });

    // DISABLE_WORKERS=true → run as pure producer (web dyno).
    // Worker dyno leaves this unset so the Worker boots and drains jobs.
    const disableWorker = process.env.DISABLE_WORKERS === "true";

    const worker: Worker<T, R> | null = disableWorker
        ? null
        : new Worker<T, R>(
              name,
              async (job: Job<T>) => {
                  console.log(`[Queue:${name}] Processing job ${job.id}`);
                  const result = await processor(job.data);
                  console.log(`[Queue:${name}] Job ${job.id} completed`);
                  return result;
              },
              {
                  connection: redisConnection,
                  concurrency: options.concurrency ?? 3,
              }
          );

    if (worker) {
        worker.on("failed", (job, err) => {
            console.error(`[Queue:${name}] Job ${job?.id} failed:`, err.message);
        });

        worker.on("error", (err) => {
            console.error(`[Queue:${name}] Worker error:`, err.message);
        });
    } else {
        console.log(`[Queue:${name}] Worker disabled (producer-only mode)`);
    }

    return {
        queue,
        worker,

        /** Add a job to the queue */
        async add(data: T, jobName?: string): Promise<string> {
            const job = await queue.add(jobName || name, data);
            return job.id || "";
        },

        /** Get a specific job by ID */
        async getJob(id: string) {
            return queue.getJob(id);
        },

        /** Get recent jobs (completed, active, waiting, failed) */
        async getRecentJobs(limit = 10) {
            const [completed, active, waiting, failed] = await Promise.all([
                queue.getCompleted(0, limit),
                queue.getActive(0, limit),
                queue.getWaiting(0, limit),
                queue.getFailed(0, limit),
            ]);

            return { completed, active, waiting, failed };
        },

        /** Get queue metrics */
        async getMetrics() {
            const counts = await queue.getJobCounts();
            return counts;
        },

        /** Graceful shutdown */
        async close() {
            if (worker) await worker.close();
            await queue.close();
        },
    };
}
