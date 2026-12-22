// ============================================
// BrickForge – Users Service (Real Implementation)
// ============================================

import bcrypt from "bcryptjs";
import { prisma } from "../../core/prisma.js";

interface UserProfile {
    id: string;
    email: string;
    plan: string;
    name: string | null;
    username: string | null;
    avatarUrl: string | null;
    bio: string | null;
    websiteUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export class UsersService {
    /**
     * Get user profile by ID.
     */
    async getById(id: string): Promise<UserProfile> {
        const user = await prisma.user.findUnique({
            where: { id },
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
            name: user.name,
            username: user.username,
            avatarUrl: user.avatarUrl,
            bio: user.bio,
            websiteUrl: user.websiteUrl,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    /**
     * Update user email.
     */
    async updateEmail(id: string, email: string): Promise<UserProfile> {
        // Check if email is already taken
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing && existing.id !== id) {
            const error = new Error("Email already in use") as Error & { statusCode: number };
            error.statusCode = 409;
            throw error;
        }

        const user = await prisma.user.update({
            where: { id },
            data: { email },
        });

        return {
            id: user.id,
            email: user.email,
            plan: user.plan,
            name: user.name,
            username: user.username,
            avatarUrl: user.avatarUrl,
            bio: user.bio,
            websiteUrl: user.websiteUrl,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    /**
     * Change user password.
     */
    async changePassword(id: string, currentPassword: string, newPassword: string): Promise<void> {
        const user = await prisma.user.findUnique({ where: { id } });

        if (!user) {
            const error = new Error("User not found") as Error & { statusCode: number };
            error.statusCode = 404;
            throw error;
        }

        // Verify current password
        const isValid = await bcrypt.compare(currentPassword, user.password);
        if (!isValid) {
            const error = new Error("Current password is incorrect") as Error & { statusCode: number };
            error.statusCode = 401;
            throw error;
        }

        // Hash and update
        const hashedPassword = await bcrypt.hash(newPassword, 12);
        await prisma.user.update({
            where: { id },
            data: { password: hashedPassword },
        });
    }

    /**
     * Update user profile (name, username, avatarUrl, bio, websiteUrl).
     */
    async updateProfile(
        id: string,
        data: { name?: string; username?: string; avatarUrl?: string; bio?: string; websiteUrl?: string }
    ): Promise<UserProfile> {
        // Check username uniqueness if provided
        if (data.username) {
            const existing = await prisma.user.findUnique({ where: { username: data.username } });
            if (existing && existing.id !== id) {
                const error = new Error("Username already taken") as Error & { statusCode: number };
                error.statusCode = 409;
                throw error;
            }
        }

        const user = await prisma.user.update({
            where: { id },
            data: {
                name: data.name ?? undefined,
                username: data.username ?? undefined,
                avatarUrl: data.avatarUrl ?? undefined,
                bio: data.bio ?? undefined,
                websiteUrl: data.websiteUrl ?? undefined,
            },
        });

        return {
            id: user.id,
            email: user.email,
            plan: user.plan,
            name: user.name,
            username: user.username,
            avatarUrl: user.avatarUrl,
            bio: user.bio,
            websiteUrl: user.websiteUrl,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        };
    }

    /**
     * Delete user account.
     */
    async deleteAccount(id: string, password: string): Promise<void> {
        const user = await prisma.user.findUnique({ where: { id } });

        if (!user) {
            const error = new Error("User not found") as Error & { statusCode: number };
            error.statusCode = 404;
            throw error;
        }

        // Verify password before deletion
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            const error = new Error("Password is incorrect") as Error & { statusCode: number };
            error.statusCode = 401;
            throw error;
        }

        await prisma.user.delete({ where: { id } });
    }
}
