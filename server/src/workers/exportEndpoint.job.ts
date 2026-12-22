// ============================================
// BrickForge – Export Endpoint Worker Job
// ============================================

import { ExportService, type ExportTarget } from "../modules/export/export.service.js";
import { createJobQueue } from "./queue.js";

export interface ExportEndpointJobData {
    endpointId: string;
    target: ExportTarget;
    includeOpenAPI?: boolean;
    includeTests?: boolean;
}

const exportService = new ExportService();

async function processExportEndpointJob(data: ExportEndpointJobData): Promise<void> {
    console.log(`[ExportEndpointJob] Starting ${data.target} export for endpoint ${data.endpointId}`);

    const result = await exportService.exportEndpoint(data.endpointId, {
        target: data.target,
        includeOpenAPI: data.includeOpenAPI,
        includeTests: data.includeTests,
    });

    console.log(`[ExportEndpointJob] Completed export for ${result.projectName} — ${result.files.length} files`);
}

export const exportEndpointQueue = createJobQueue<ExportEndpointJobData>(
    "export-endpoint",
    processExportEndpointJob
);
