import { API_URL } from "@/services/api-url";

export interface Project {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    _count?: {
        endpoints: number;
    };
}

export const ProjectsService = {
    /**
     * Get all projects for the current user.
     */
    async list(token: string): Promise<Project[]> {
        const res = await fetch(`${API_URL}/projects`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            throw new Error("Failed to fetch projects");
        }

        return res.json();
    },

    /**
     * Create a new project.
     */
    async create(token: string, data: { name: string; description?: string }): Promise<Project> {
        const res = await fetch(`${API_URL}/projects`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            const error = await res.json();
            throw new Error(error.message || "Failed to create project");
        }

        return res.json();
    },

    /**
     * Get a project by ID.
     */
    async get(token: string, projectId: string): Promise<Project> {
        const res = await fetch(`${API_URL}/projects/${projectId}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            throw new Error("Failed to fetch project");
        }

        return res.json();
    },

    /**
     * Update a project.
     */
    async update(token: string, projectId: string, data: { name?: string; description?: string }): Promise<Project> {
        const res = await fetch(`${API_URL}/projects/${projectId}`, {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(data),
        });

        if (!res.ok) {
            throw new Error("Failed to update project");
        }

        return res.json();
    },

    /**
     * Delete a project.
     */
    async delete(token: string, projectId: string): Promise<void> {
        const res = await fetch(`${API_URL}/projects/${projectId}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        if (!res.ok) {
            throw new Error("Failed to delete project");
        }
    }
};
