import type { Request, Response, NextFunction } from "express";
import { bricksService } from "./bricks.service.js";
import { validateBrickChain, type SchemaDefinition } from "../../core/chain-validator.js";

export class BricksController {
    async list(req: Request, res: Response, next: NextFunction) {
        try {
            const bricks = await bricksService.list(req.query.endpointId as string);
            res.json(bricks);
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const brick = await bricksService.create(req.body);
            res.status(201).json(brick);
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const brick = await bricksService.update(req.params.id as string, req.body);
            res.json(brick);
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            await bricksService.delete(req.params.id as string);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

    async reorder(req: Request, res: Response, next: NextFunction) {
        try {
            const bricks = await bricksService.reorder(req.body.endpointId, req.body.brickIds);
            res.json(bricks);
        } catch (error) {
            next(error);
        }
    }

    async generate(req: Request, res: Response, next: NextFunction) {
        try {
            const brick = await bricksService.generate(req.params.id as string);
            res.json(brick);
        } catch (error) {
            next(error);
        }
    }

    async test(req: Request, res: Response, next: NextFunction) {
        try {
            const payload = (req.body?.requestPayload ?? {}) as Record<string, unknown>;
            const result = await bricksService.testRun(req.params.id as string, payload);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }

    async validateChain(req: Request, res: Response, next: NextFunction) {
        try {
            const bricks = await bricksService.list(req.params.endpointId as string);

            const errors = validateBrickChain(
                bricks.map(b => ({
                    id: b.id,
                    inputSchema: (b.inputSchema || {}) as unknown as SchemaDefinition,
                    outputSchema: (b.outputSchema || {}) as unknown as SchemaDefinition,
                }))
            );

            res.json({
                valid: errors.length === 0,
                errors,
                brickCount: bricks.length,
            });
        } catch (error) {
            next(error);
        }
    }

    async getCodeVersions(req: Request, res: Response, next: NextFunction) {
        try {
            const versions = await bricksService.getCodeVersions(req.params.id as string);
            res.json(versions);
        } catch (error) {
            next(error);
        }
    }

    async compareVersions(req: Request, res: Response, next: NextFunction) {
        try {
            const { brickId, versionA, versionB } = req.body;
            const comparison = await bricksService.compareVersions(
                brickId,
                Number(versionA),
                Number(versionB)
            );
            res.json(comparison);
        } catch (error) {
            next(error);
        }
    }
}
