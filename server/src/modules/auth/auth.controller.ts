// ============================================
// BrickForge – Auth Controller
// ============================================

import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { AuthService } from "./auth.service.js";
import type { AuthRequest } from "../../middleware/auth.middleware.js";

const authService = new AuthService();

// Validation schemas
const registerSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

const loginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(1, "Password is required"),
});

const refreshSchema = z.object({
    refreshToken: z.string().min(1, "Refresh token is required"),
});

export class AuthController {
    async register(req: Request, res: Response, next: NextFunction) {
        try {
            const data = registerSchema.parse(req.body);
            const result = await authService.register(data);
            res.status(201).json(result);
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

    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const data = loginSchema.parse(req.body);
            const result = await authService.login(data);
            res.json(result);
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

    async me(req: AuthRequest, res: Response, next: NextFunction) {
        try {
            if (!req.userId) {
                return res.status(401).json({ message: "Not authenticated" });
            }
            const user = await authService.me(req.userId);
            res.json(user);
        } catch (error) {
            next(error);
        }
    }

    async refresh(req: Request, res: Response, next: NextFunction) {
        try {
            const { refreshToken } = refreshSchema.parse(req.body);
            const tokens = await authService.refresh(refreshToken);
            res.json(tokens);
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
