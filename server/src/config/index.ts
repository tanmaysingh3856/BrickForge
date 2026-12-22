import dotenv from "dotenv";
import path from "path";

// Load .env from project root (parent of server/)
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });
// Fallback: also try current directory
dotenv.config();

function requiredEnv(name: string): string {
    const value = process.env[name];
    if (!value?.trim()) throw new Error(`Missing required environment variable: ${name}`);
    return value;
}

export const config = {
    port: Number(process.env.PORT) || 4000,
    corsOrigin: process.env.CORS_ORIGIN?.replace(/\/$/, "") ?? "http://localhost:3000",

    // Database
    databaseUrl: process.env.DATABASE_URL ?? "",

    // Redis
    redisUrl: process.env.REDIS_URL ?? "redis://localhost:6379",

    // JWT
    jwtSecret: requiredEnv("JWT_SECRET"),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",

    // AI (Raiden)
    aiProvider: process.env.AI_PROVIDER ?? "raiden",
    aiBaseUrl: requiredEnv("AI_BASE_URL"),
    aiModel: process.env.AI_MODEL ?? "gpt-4o-latest",

    // Environment
    nodeEnv: process.env.NODE_ENV ?? "development",
    isProduction: process.env.NODE_ENV === "production",
} as const;
