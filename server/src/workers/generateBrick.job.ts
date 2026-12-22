// ============================================
// BrickForge – Generate Brick Worker Job
// ============================================

import { bricksService } from "../modules/bricks/bricks.service.js";
import { createJobQueue } from "./queue.js";

export interface GenerateBrickJobData {
    brickId: string;
    prompt?: string;
}

async function processGenerateBrickJob(data: GenerateBrickJobData): Promise<void> {
    console.log(`[GenerateBrickJob] Starting generation for brick ${data.brickId}`);

    // Optionally update prompt before generation
    if (data.prompt) {
        await bricksService.update(data.brickId, { aiPrompt: data.prompt });
    }

    await bricksService.generate(data.brickId);

    console.log(`[GenerateBrickJob] Completed generation for brick ${data.brickId}`);
}

export const generateBrickQueue = createJobQueue<GenerateBrickJobData>(
    "generate-brick",
    processGenerateBrickJob
);
