import type { Request, Response, NextFunction } from "express";

/**
 * Global error handling middleware.
 * Must have 4 parameters to be recognized as error middleware by Express.
 */
export function errorMiddleware(
    error: Error,
    _req: Request,
    res: Response,
    next: NextFunction
) {
    void next;
    console.error(`[Error] ${error.message}`);

    const statusCode = (error as Error & { statusCode?: number }).statusCode ?? 500;
    const message = error.message || "Internal server error";

    res.status(statusCode).json({
        status: "error",
        message,
        ...(process.env.NODE_ENV !== "production" && { stack: error.stack }),
    });
}
