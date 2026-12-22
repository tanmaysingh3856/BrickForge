// ============================================
// BrickForge – Auth Service (Real Implementation)
// ============================================
// Handles registration, login, and JWT token refresh
// with bcrypt password hashing and Prisma DB access.

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../core/prisma.js";
import { config } from "../../config/index.js";

interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

export interface UserPayload {
    id: string;
    email: string;
    plan: string;
    name: string | null;
    avatarUrl: string | null;
}

export class AuthService {
    /**
     * Register a new user.
     */
    async register(data: { email: string; password: string }): Promise<{ user: UserPayload; tokens: AuthTokens }> {
        // Check if user already exists
        const existing = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (existing) {
            const error = new Error("Email already registered") as Error & { statusCode: number };
            error.statusCode = 409;
            throw error;
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(data.password, 12);

        // Create user
        const user = await prisma.user.create({
            data: {
                email: data.email,
                password: hashedPassword,
            },
        });

        // Generate tokens
        const tokens = this.generateTokens(user.id);

        return {
            user: {
                id: user.id,
                email: user.email,
                plan: user.plan,
                name: (user as any).name,
                avatarUrl: (user as any).avatarUrl,
            },
            tokens,
        };
    }

    /**
     * Login with email and password.
     */
    async login(data: { email: string; password: string }): Promise<{ user: UserPayload; tokens: AuthTokens }> {
        // Find user
        const user = await prisma.user.findUnique({
            where: { email: data.email },
        });

        if (!user) {
            const error = new Error("Invalid email or password") as Error & { statusCode: number };
            error.statusCode = 401;
            throw error;
        }

        // Verify password
        const isValid = await bcrypt.compare(data.password, user.password);

        if (!isValid) {
            const error = new Error("Invalid email or password") as Error & { statusCode: number };
            error.statusCode = 401;
            throw error;
        }

        // Generate tokens
        const tokens = this.generateTokens(user.id);

        return {
            user: {
                id: user.id,
                email: user.email,
                plan: user.plan,
                name: (user as any).name,
                avatarUrl: (user as any).avatarUrl,
            },
            tokens,
        };
    }

    /**
     * Get current user profile from token.
     */
    async me(userId: string): Promise<UserPayload> {
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            const error = new Error("User not found") as Error & { statusCode: number };
            error.statusCode = 404;
            throw error;
        }

        return {
            id: user.id,
            email: user.email,
            plan: user.plan,
            name: (user as any).name,
            avatarUrl: (user as any).avatarUrl,
        };
    }

    /**
     * Refresh access token using a valid refresh token.
     */
    async refresh(refreshToken: string): Promise<AuthTokens> {
        try {
            const payload = jwt.verify(refreshToken, config.jwtSecret) as {
                userId: string;
                type: string;
            };

            if (payload.type !== "refresh") {
                throw new Error("Invalid token type");
            }

            // Verify user still exists
            const user = await prisma.user.findUnique({
                where: { id: payload.userId },
            });

            if (!user) {
                throw new Error("User not found");
            }

            return this.generateTokens(user.id);
        } catch {
            const error = new Error("Invalid or expired refresh token") as Error & { statusCode: number };
            error.statusCode = 401;
            throw error;
        }
    }

    /**
     * Generate access + refresh token pair.
     */
    private generateTokens(userId: string): AuthTokens {
        const accessToken = jwt.sign(
            { userId, type: "access" },
            config.jwtSecret,
            { expiresIn: 900 } // 15 minutes
        );

        const refreshToken = jwt.sign(
            { userId, type: "refresh" },
            config.jwtSecret,
            { expiresIn: 604800 } // 7 days
        );

        return { accessToken, refreshToken };
    }
}
