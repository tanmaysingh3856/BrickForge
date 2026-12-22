// ============================================
// BrickForge – Prisma Client Singleton
// ============================================

import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
};

/**
 * Append connection-pool query params to DATABASE_URL if the operator
 * hasn't already set them. Prisma defaults to num_cpus*2+1 which is
 * often too tight on shared dynos and starves concurrent workers.
 *
 * Override values via PRISMA_CONNECTION_LIMIT and PRISMA_POOL_TIMEOUT.
 */
function withPoolParams(url: string | undefined): string | undefined {
    if (!url) return url;
    try {
        const parsed = new URL(url);
        const limit = process.env.PRISMA_CONNECTION_LIMIT ?? "20";
        const timeout = process.env.PRISMA_POOL_TIMEOUT ?? "10";
        if (!parsed.searchParams.has("connection_limit")) {
            parsed.searchParams.set("connection_limit", limit);
        }
        if (!parsed.searchParams.has("pool_timeout")) {
            parsed.searchParams.set("pool_timeout", timeout);
        }
        return parsed.toString();
    } catch {
        return url;
    }
}

if (process.env.DATABASE_URL) {
    process.env.DATABASE_URL = withPoolParams(process.env.DATABASE_URL);
}

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
    });

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}
