import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config/index.js";

export interface AuthRequest extends Request {
    userId?: string;
}

export function authMiddleware(
    req: AuthRequest,
    res: Response,
    next: NextFunction
) {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Missing or invalid token" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const payload = jwt.verify(token, config.jwtSecret) as { userId?: string; type?: string };
        if (payload.type !== "access" || !payload.userId) {
            return res.status(401).json({ message: "Invalid token type" });
        }
        req.userId = payload.userId;
        next();
    } catch {
        return res.status(401).json({ message: "Invalid or expired token" });
    }
}
