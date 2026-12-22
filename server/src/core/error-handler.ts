// ============================================
// BrickForge – Global Error Handler
// ============================================

import type { Request, Response, NextFunction } from "express";

export class AppError extends Error {
    constructor(
        public statusCode: number,
        public message: string,
        public isOperational = true
    ) {
        super(message);
        Object.setPrototypeOf(this, AppError.prototype);
    }
}

export function errorHandler(
    error: Error,
    _req: Request,
    res: Response,
    next: NextFunction
) {
    void next;
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            status: "error",
            message: error.message,
        });
    }

    console.error("Unhandled error:", error);

    return res.status(500).json({
        status: "error",
        message: "Internal server error",
    });
}
