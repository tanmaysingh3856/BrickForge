
import { apiClient as api } from "./api";

export interface Endpoint {
    id: string;
    projectId: string;
    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
    route: string;
    description?: string;
    version: number;
    createdAt: string;
    updatedAt: string;
    _count?: {
        bricks: number;
    };
}

export const EndpointsService = {
    async list(projectId: string): Promise<Endpoint[]> {
        const response = await api.get<Endpoint[]>(`/endpoints?projectId=${projectId}`);
        return response;
    },

    async getById(id: string): Promise<Endpoint> {
        const response = await api.get<Endpoint>(`/endpoints/${id}`);
        return response;
    },

    async create(data: { projectId: string; method: string; route: string; description?: string }): Promise<Endpoint> {
        const response = await api.post<Endpoint>("/endpoints", data);
        return response;
    },

    async update(id: string, data: Partial<Endpoint>): Promise<Endpoint> {
        const response = await api.patch<Endpoint>(`/endpoints/${id}`, data);
        return response;
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/endpoints/${id}`);
    },

    async duplicate(id: string): Promise<Endpoint> {
        const response = await api.post<Endpoint>(`/endpoints/${id}/duplicate`);
        return response;
    }
};
