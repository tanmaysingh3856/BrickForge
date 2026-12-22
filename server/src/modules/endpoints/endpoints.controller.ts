import type { Request, Response, NextFunction } from "express";
import { EndpointsService } from "./endpoints.service.js";

const endpointsService = new EndpointsService();

export class EndpointsController {
    async list(req: Request, res: Response, next: NextFunction) {
        try {
            const endpoints = await endpointsService.list(req.query.projectId as string);
            res.json(endpoints);
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const endpoint = await endpointsService.getById(req.params.id as string);
            res.json(endpoint);
        } catch (error) {
            next(error);
        }
    }

    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const endpoint = await endpointsService.create(req.body);
            res.status(201).json(endpoint);
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const endpoint = await endpointsService.update(req.params.id as string, req.body);
            res.json(endpoint);
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            await endpointsService.delete(req.params.id as string);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

    async duplicate(req: Request, res: Response, next: NextFunction) {
        try {
            const endpoint = await endpointsService.duplicate(req.params.id as string);
            res.status(201).json(endpoint);
        } catch (error) {
            next(error);
        }
    }
}
