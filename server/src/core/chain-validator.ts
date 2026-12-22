// ============================================
// BrickForge – Chain Validator
// ============================================
// Validates that brick input/output schemas chain correctly.

export interface SchemaDefinition {
    type: string;
    properties: Record<string, unknown>;
    required?: string[];
}

export interface ChainValidationError {
    fromBrickId: string;
    toBrickId: string;
    message: string;
}

/**
 * Validate that each brick's output schema is compatible
 * with the next brick's input schema.
 */
export function validateBrickChain(
    bricks: Array<{
        id: string;
        inputSchema: SchemaDefinition;
        outputSchema: SchemaDefinition;
    }>
): ChainValidationError[] {
    const errors: ChainValidationError[] = [];

    for (let i = 0; i < bricks.length - 1; i++) {
        const current = bricks[i];
        const next = bricks[i + 1];

        // Basic compatibility check: ensure output properties contain
        // the required input properties of the next brick
        const outputProps = Object.keys(current.outputSchema.properties ?? {});
        const requiredInputProps = next.inputSchema.required ?? [];

        for (const requiredProp of requiredInputProps) {
            if (!outputProps.includes(requiredProp)) {
                errors.push({
                    fromBrickId: current.id,
                    toBrickId: next.id,
                    message: `Missing required property "${requiredProp}" in output of brick "${current.id}"`,
                });
            }
        }
    }

    return errors;
}
