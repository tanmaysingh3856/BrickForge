import { apiClient } from "./api";

export interface ExportFile {
    path: string;
    content: string;
}

export interface ExportResult {
    projectName: string;
    target: string;
    endpoint: {
        method: string;
        route: string;
        brickCount: number;
    };
    files: ExportFile[];
}

export const exportService = {
    exportEndpoint: async (
        endpointId: string,
        options: {
            target?: string;
            includeOpenAPI?: boolean;
            includeTests?: boolean;
        } = {}
    ): Promise<ExportResult> => {
        return apiClient.post<ExportResult>(`/export/${endpointId}`, {
            target: options.target || "express",
            includeOpenAPI: options.includeOpenAPI ?? false,
            includeTests: options.includeTests ?? false,
        });
    },

    /**
     * Download export files by triggering browser download for each file.
     */
    downloadFiles: (result: ExportResult) => {
        for (const file of result.files) {
            const blob = new Blob([file.content], { type: "text/plain" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = file.path;
            a.click();
            URL.revokeObjectURL(url);
        }
    },
};
