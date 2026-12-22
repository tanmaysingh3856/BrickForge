import { Request, Response, NextFunction } from "express";
import { projectsService } from "./projects.service.js";
import { z } from "zod";

const createProjectSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().optional(),
});

const updateProjectSchema = z.object({
    name: z.string().min(1, "Name is required").optional(),
    description: z.string().optional(),
});

export class ProjectsController {
    /**
     * Get all projects for the authenticated user.
     */
    async list(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).userId;
            const projects = await projectsService.getProjects(userId);
            res.json(projects);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create a new project.
     */
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, description } = createProjectSchema.parse(req.body);
            const userId = (req as any).userId;

            const project = await projectsService.createProject(userId, { name, description });
            res.status(201).json(project);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get a specific project.
     */
    async get(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).userId;
            const projectId = req.params.id as string;

            const project = await projectsService.getProject(userId, projectId);
            if (!project) {
                res.status(404).json({ message: "Project not found" });
                return;
            }

            res.json(project);
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update a project.
     */
    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, description } = updateProjectSchema.parse(req.body);
            const userId = (req as any).userId;
            const projectId = req.params.id as string;

            const project = await projectsService.updateProject(userId, projectId, { name, description });
            res.json(project);
        } catch (error) {
            if (error instanceof Error && error.message === "Project not found") {
                res.status(404).json({ message: "Project not found" });
            } else {
                next(error);
            }
        }
    }

    /**
     * Delete a project.
     */
    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = (req as any).userId;
            const projectId = req.params.id as string;

            await projectsService.deleteProject(userId, projectId);
            res.status(204).send();
        } catch (error) {
            if (error instanceof Error && error.message === "Project not found") {
                res.status(404).json({ message: "Project not found" });
            } else {
                next(error);
            }
        }
    }
}

export const projectsController = new ProjectsController();
