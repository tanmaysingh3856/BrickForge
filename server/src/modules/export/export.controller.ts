import type { Request, Response, NextFunction } from "express";
import { ExportService } from "./export.service.js";

const exportService = new ExportService();

export class ExportController {
    async exportEndpoint(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await exportService.exportEndpoint(req.params.endpointId as string, {
                target: req.body.target || "express",
                includeOpenAPI: req.body.includeOpenAPI ?? false,
                includeTests: req.body.includeTests ?? false,
            });

            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
