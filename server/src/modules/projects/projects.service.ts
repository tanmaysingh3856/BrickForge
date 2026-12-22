import { prisma } from "../../core/prisma.js";
import { Project } from "@prisma/client";

export class ProjectsService {
    /**
     * Create a new project.
     */
    async createProject(userId: string, data: { name: string; description?: string }): Promise<Project> {
        return prisma.project.create({
            data: {
                userId,
                name: data.name,
                description: data.description,
            },
        });
    }

    /**
     * Get all projects for a user.
     */
    async getProjects(userId: string): Promise<Project[]> {
        return prisma.project.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            include: {
                _count: {
                    select: { endpoints: true },
                },
            },
        });
    }

    /**
     * Get a single project by ID.
     */
    async getProject(userId: string, projectId: string): Promise<Project | null> {
        return prisma.project.findFirst({
            where: { id: projectId, userId },
            include: {
                _count: {
                    select: { endpoints: true },
                },
            },
        });
    }

    /**
     * Update a project.
     */
    async updateProject(userId: string, projectId: string, data: { name?: string; description?: string }): Promise<Project> {
        // Ensure project belongs to user
        const project = await this.getProject(userId, projectId);
        if (!project) {
            throw new Error("Project not found");
        }

        return prisma.project.update({
            where: { id: projectId },
            data,
        });
    }

    /**
     * Delete a project.
     */
    async deleteProject(userId: string, projectId: string): Promise<void> {
        // Ensure project belongs to user
        const project = await this.getProject(userId, projectId);
        if (!project) {
            throw new Error("Project not found");
        }

        await prisma.project.delete({
            where: { id: projectId },
        });
    }
}

export const projectsService = new ProjectsService();
