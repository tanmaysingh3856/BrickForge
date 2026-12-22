import { apiClient } from "./api";
import type { Brick } from "@/types";

export const brickService = {
    list: async (endpointId: string) => {
        return apiClient.get<Brick[]>(`/bricks?endpointId=${endpointId}`);
    },

    create: async (endpointId: string, type: string, intent: string) => {
        return apiClient.post<Brick>("/bricks", { endpointId, type, intent });
    },

    update: async (id: string, data: Partial<Brick>) => {
        return apiClient.patch<Brick>(`/bricks/${id}`, data);
    },

    delete: async (id: string) => {
        return apiClient.delete(`/bricks/${id}`);
    },

    reorder: async (endpointId: string, brickIds: string[]) => {
        return apiClient.put<Brick[]>("/bricks/reorder", { endpointId, brickIds });
    },

    generate: async (id: string) => {
        return apiClient.post<Brick>(`/bricks/${id}/generate`);
    },

    test: async (id: string, requestPayload: Record<string, unknown>) => {
        return apiClient.post<{
            brickId: string;
            success: boolean;
            response: unknown;
            statusCode: number;
            logs: Array<{
                brickId: string;
                brickType: string;
                level: "info" | "error" | "warn";
                message: string;
                timestamp: string;
                durationMs?: number;
                status: "success" | "error" | "skipped";
                error?: string;
            }>;
            totalDurationMs: number;
        }>(`/bricks/${id}/test`, { requestPayload });
    },

    getVersions: async (brickId: string) => {
        return apiClient.get<Array<{
            id: string;
            version: number;
            code: string;
            aiPrompt: string;
            createdAt: string;
        }>>(`/bricks/${brickId}/versions`);
    },

    compareVersions: async (brickId: string, versionA: number, versionB: number) => {
        return apiClient.post<{
            brickId: string;
            versionA: { version: number; code: string; aiPrompt: string; createdAt: string };
            versionB: { version: number; code: string; aiPrompt: string; createdAt: string };
        }>("/bricks/compare-versions", { brickId, versionA, versionB });
    },

    validateChain: async (endpointId: string) => {
        return apiClient.post<{
            valid: boolean;
            errors: Array<{ message: string; fromBrickId: string; toBrickId: string }>;
            brickCount: number;
        }>(`/bricks/validate/${endpointId}`);
    },
};
