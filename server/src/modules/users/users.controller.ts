// ============================================
// BrickForge – Users Controller
// ============================================

import type { Response, NextFunction } from "express";
import { z } from "zod";
import { UsersService } from "./users.service.js";
import type { AuthRequest } from "../../middleware/auth.middleware.js";

const usersService = new UsersService();

const updateEmailSchema = z.object({
    email: z.string().email("Invalid email address"),
});

const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

const deleteAccountSchema = z.object({
    password: z.string().min(1, "Password is required"),
});

const updateProfileSchema = z.object({
    name: z.string().max(100).optional(),
    username: z.string().max(50).optional(),
    avatarUrl: z.string().url().optional().or(z.literal("")),
    bio: z.string().max(500).optional(),
    websiteUrl: z.string().url().optional().or(z.literal("")),
});

export class UsersController {
    async getProfile(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
            const user = await usersService.getById(req.userId);
            res.json(user);
        } catch (error) {
            next(error);
        }
    }

    async updateEmail(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
            const { email } = updateEmailSchema.parse(req.body);
            const user = await usersService.updateEmail(req.userId, email);
            res.json(user);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: "Validation error",
                    errors: error.issues.map((e) => ({ field: e.path.join("."), message: e.message })),
                });
            }
            next(error);
        }
    }

    async changePassword(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
            const data = changePasswordSchema.parse(req.body);
            await usersService.changePassword(req.userId, data.currentPassword, data.newPassword);
            res.json({ message: "Password changed successfully" });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: "Validation error",
                    errors: error.issues.map((e) => ({ field: e.path.join("."), message: e.message })),
                });
            }
            next(error);
        }
    }

    async deleteAccount(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
            const { password } = deleteAccountSchema.parse(req.body);
            await usersService.deleteAccount(req.userId, password);
            res.json({ message: "Account deleted successfully" });
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: "Validation error",
                    errors: error.issues.map((e) => ({ field: e.path.join("."), message: e.message })),
                });
            }
            next(error);
        }
    }

    async updateProfile(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) return res.status(401).json({ message: "Not authenticated" });
            const data = updateProfileSchema.parse(req.body);
            const user = await usersService.updateProfile(req.userId, data);
            res.json(user);
        } catch (error) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({
                    message: "Validation error",
                    errors: error.issues.map((e) => ({ field: e.path.join("."), message: e.message })),
                });
            }
            next(error);
        }
    }
}
