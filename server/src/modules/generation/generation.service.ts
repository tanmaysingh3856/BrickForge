import { bricksService } from "../bricks/bricks.service.js";

export class GenerationService {
    /**
     * Generate code for a brick using AI.
     * Delegates to bricksService which handles prompt building + AI call + DB update.
     */
    async generate(data: { brickId: string; prompt?: string }) {
        // Optionally update the AI prompt before generation
        if (data.prompt) {
            await bricksService.update(data.brickId, { aiPrompt: data.prompt });
        }

        const brick = await bricksService.generate(data.brickId);

        return {
            brickId: brick.id,
            generatedCode: brick.generatedCode,
            type: brick.type,
            intent: brick.intent,
        };
    }

    /**
     * Regenerate code for an existing brick.
     * Re-invokes AI generation with the same intent/schema.
     */
    async regenerate(brickId: string) {
        const brick = await bricksService.generate(brickId);

        return {
            brickId: brick.id,
            generatedCode: brick.generatedCode,
            type: brick.type,
            intent: brick.intent,
        };
    }
}
