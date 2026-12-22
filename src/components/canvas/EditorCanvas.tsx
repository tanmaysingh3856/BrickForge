"use client";

import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import type { BrickSchema } from "@/types";

interface EditorCanvasProps {
    bricks: Array<{
        id: string;
        type: string;
        intent: string;
        inputSchema?: BrickSchema;
        outputSchema?: BrickSchema;
    }>;
}

const typeColors: Record<string, string> = {
    db: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    auth: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    service: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    logic: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    notification: "bg-pink-500/10 text-pink-500 border-pink-500/20",
};

const typeBorderColors: Record<string, string> = {
    db: "border-emerald-500/40",
    auth: "border-amber-500/40",
    service: "border-blue-500/40",
    logic: "border-purple-500/40",
    notification: "border-pink-500/40",
};

/**
 * Check if two schemas are compatible (output → input).
 * A match means the output keys cover the required input keys.
 */
function checkSchemaCompatibility(
    outputSchema?: BrickSchema,
    inputSchema?: BrickSchema
): { compatible: boolean; matched: string[]; missing: string[] } {
    const outputProps = outputSchema?.properties
        ? Object.keys(outputSchema.properties)
        : [];
    const inputProps = inputSchema?.properties
        ? Object.keys(inputSchema.properties)
        : [];
    const inputRequired = inputSchema?.required ?? [];

    if (outputProps.length === 0 && inputProps.length === 0) {
        return { compatible: true, matched: [], missing: [] };
    }

    const matched = inputProps.filter((key) => outputProps.includes(key));
    const missing = inputRequired.filter((key) => !outputProps.includes(key));

    return {
        compatible: missing.length === 0,
        matched,
        missing,
    };
}

function SchemaPreview({ schema, label }: { schema?: BrickSchema; label: string }) {
    const props = schema?.properties ? Object.keys(schema.properties) : [];
    if (props.length === 0) return null;

    return (
        <div className="mt-1">
            <span className="text-[9px] uppercase tracking-wider text-muted-foreground/60 font-medium">
                {label}
            </span>
            <div className="flex flex-wrap gap-0.5 mt-0.5">
                {props.slice(0, 5).map((key) => (
                    <span
                        key={key}
                        className="text-[9px] px-1 py-0 rounded bg-muted text-muted-foreground font-mono"
                    >
                        {key}
                    </span>
                ))}
                {props.length > 5 && (
                    <span className="text-[9px] text-muted-foreground/50">
                        +{props.length - 5}
                    </span>
                )}
            </div>
        </div>
    );
}

function ChainConnector({
    outputSchema,
    inputSchema,
}: {
    outputSchema?: BrickSchema;
    inputSchema?: BrickSchema;
}) {
    const { compatible, matched, missing } = checkSchemaCompatibility(
        outputSchema,
        inputSchema
    );

    const hasSchemas =
        (outputSchema?.properties && Object.keys(outputSchema.properties).length > 0) ||
        (inputSchema?.properties && Object.keys(inputSchema.properties).length > 0);

    return (
        <div className="flex flex-col items-center py-0.5">
            <div
                className={`h-3 w-px ${hasSchemas
                        ? compatible
                            ? "bg-green-500/60"
                            : "bg-red-500/60"
                        : "bg-border"
                    }`}
            />
            {hasSchemas ? (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div
                            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-medium ${compatible
                                    ? "bg-green-500/10 text-green-500 border border-green-500/20"
                                    : "bg-red-500/10 text-red-500 border border-red-500/20"
                                }`}
                        >
                            {compatible ? "✓ Compatible" : `⚠ ${missing.length} missing`}
                        </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-64">
                        {compatible ? (
                            <div>
                                <p className="font-medium text-green-500 text-xs">Types match</p>
                                {matched.length > 0 && (
                                    <p className="text-[10px] text-muted-foreground mt-1">
                                        Matched: {matched.join(", ")}
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div>
                                <p className="font-medium text-red-500 text-xs">Missing required fields</p>
                                <p className="text-[10px] text-muted-foreground mt-1">
                                    Missing: {missing.join(", ")}
                                </p>
                                {matched.length > 0 && (
                                    <p className="text-[10px] text-muted-foreground">
                                        Matched: {matched.join(", ")}
                                    </p>
                                )}
                            </div>
                        )}
                    </TooltipContent>
                </Tooltip>
            ) : (
                <div className="text-muted-foreground text-[10px]">↓</div>
            )}
            <div
                className={`h-3 w-px ${hasSchemas
                        ? compatible
                            ? "bg-green-500/60"
                            : "bg-red-500/60"
                        : "bg-border"
                    }`}
            />
        </div>
    );
}

export function EditorCanvas({ bricks }: EditorCanvasProps) {
    return (
        <div className="flex h-full items-center justify-center p-8">
            <div className="flex flex-col items-center gap-1">
                {bricks.map((brick, index) => (
                    <div key={brick.id} className="flex flex-col items-center">
                        <Card
                            className={`w-72 cursor-pointer transition-all hover:shadow-md hover:scale-[1.02] 
                                ${typeBorderColors[brick.type] ?? ""} border-l-2`}
                        >
                            <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-1">
                                    <Badge className={typeColors[brick.type] ?? ""}>
                                        {brick.type}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        #{index + 1}
                                    </span>
                                </div>
                                <p className="text-sm">{brick.intent}</p>

                                {/* Schema previews */}
                                <div className="flex gap-3 mt-1.5">
                                    <SchemaPreview schema={brick.inputSchema} label="in" />
                                    <SchemaPreview schema={brick.outputSchema} label="out" />
                                </div>
                            </CardContent>
                        </Card>

                        {/* Chain connector with type compatibility */}
                        {index < bricks.length - 1 && (
                            <ChainConnector
                                outputSchema={brick.outputSchema}
                                inputSchema={bricks[index + 1]?.inputSchema}
                            />
                        )}
                    </div>
                ))}

                {bricks.length === 0 && (
                    <Card className="w-72 border-dashed">
                        <CardContent className="p-6 text-center">
                            <p className="text-sm text-muted-foreground">
                                Add your first brick to start building
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
