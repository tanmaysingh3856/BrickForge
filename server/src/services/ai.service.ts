// ============================================
// BrickForge – AI Service
// ============================================
// Calls the Raiden AI API for scoped, per-brick code generation.

import { config } from "../config/index.js";

export interface PromptInput {
    task: string;
    inputSchema: Record<string, unknown>;
    outputSchema: Record<string, unknown>;
    dbSchema?: Record<string, unknown>;
    constraints: string[];
}

export interface AIGenerationResult {
    code: string;
    model: string;
    rawResponse: string;
}

export class AIService {
    private baseUrl: string;
    private model: string;

    constructor() {
        this.baseUrl = config.aiBaseUrl;
        this.model = config.aiModel;
    }

    /**
     * Build a scoped prompt from brick metadata.
     * No cross-brick context is injected — isolation by design.
     */
    buildPrompt(input: PromptInput): string {
        return [
            `Task: ${input.task}`,
            `Input Schema: ${JSON.stringify(input.inputSchema, null, 2)}`,
            `Output Schema: ${JSON.stringify(input.outputSchema, null, 2)}`,
            input.dbSchema
                ? `Database Schema: ${JSON.stringify(input.dbSchema, null, 2)}`
                : null,
            `Constraints:`,
            ...input.constraints.map((c) => `- ${c}`),
            "",
            "Generate a TypeScript function that implements this task.",
            "The function should accept the input schema and return the output schema.",
            "Use strict typing. Handle errors gracefully.",
            "Return ONLY the code, no explanations.",
        ]
            .filter(Boolean)
            .join("\n");
    }

    /**
     * Call the Raiden AI API with a scoped prompt.
     * Calls the configured AI_BASE_URL.
     */
    async generate(input: PromptInput): Promise<AIGenerationResult> {
        const prompt = this.buildPrompt(input);

        const url = new URL(this.baseUrl);
        url.searchParams.set("text", prompt);
        url.searchParams.set("model", this.model);
        url.searchParams.set("new_session", "true");

        console.log(`[AI Service] Calling Raiden API with model: ${this.model}`);
        console.log(`[AI Service] Prompt length: ${prompt.length} chars`);

        try {
            const response = await fetch(url.toString());

            if (!response.ok) {
                throw new Error(`Raiden API error: ${response.status} ${response.statusText}`);
            }

            const data = await response.json() as { generated_text: string };
            const generatedText = data.generated_text;

            // Extract code from the response (strip markdown fences if present)
            const code = this.extractCode(generatedText);

            return {
                code,
                model: this.model,
                rawResponse: JSON.stringify(data),
            };
        } catch (error) {
            console.error("[AI Service] Generation failed:", error);
            throw new Error(
                `AI generation failed: ${error instanceof Error ? error.message : "Unknown error"}`
            );
        }
    }

    /**
     * Extract code from AI response, stripping markdown code fences if present.
     */
    private extractCode(response: string): string {
        // Try to extract from ```typescript ... ``` or ```ts ... ``` blocks
        const codeBlockMatch = response.match(
            /```(?:typescript|ts|javascript|js)?\s*\n([\s\S]*?)```/
        );

        if (codeBlockMatch) {
            return codeBlockMatch[1].trim();
        }

        // If no code block found, return the raw response trimmed
        return response.trim();
    }
}

export const aiService = new AIService();
