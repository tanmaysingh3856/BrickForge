import type { Request, Response, NextFunction } from "express";
import { GenerationService } from "./generation.service.js";

const generationService = new GenerationService();

export class GenerationController {
    async generate(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await generationService.generate(req.body);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async regenerate(req: Request, res: Response, next: NextFunction) {
        try {
            const result = await generationService.regenerate(req.params.brickId as string);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}
