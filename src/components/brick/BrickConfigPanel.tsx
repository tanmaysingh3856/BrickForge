"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useEditorStore } from "@/store/useEditorStore";
import { useBricks } from "@/hooks/useBricks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { BrickType } from "@/types";

type TestLog = {
    brickId: string;
    brickType: string;
    level: "info" | "error" | "warn";
    message: string;
    timestamp: string;
    durationMs?: number;
    status: "success" | "error" | "skipped";
    error?: string;
};

type TestResult = {
    success: boolean;
    response: unknown;
    statusCode: number;
    logs: TestLog[];
    totalDurationMs: number;
};

export function BrickConfigPanel({ endpointId }: { endpointId: string }) {
    const { selectedBrickId } = useEditorStore();
    const { bricks, updateBrick, generateBrick, isGenerating, testBrick, isTesting } = useBricks(endpointId);

    const brick = useMemo(
        () => bricks?.find((b) => b.id === selectedBrickId),
        [bricks, selectedBrickId]
    );
    const [prompt, setPrompt] = useState(() => brick?.aiPrompt ?? "");
    const [intent, setIntent] = useState(() => brick?.intent ?? "");
    const [activeTab, setActiveTab] = useState("config");
    const [testPayload, setTestPayload] = useState<string>('{\n  "input": "hello"\n}');
    const [testResult, setTestResult] = useState<TestResult | null>(null);
    const [testError, setTestError] = useState<string | null>(null);

    const handleRunTest = useCallback(async () => {
        if (!brick) return;
        setTestError(null);
        let parsed: Record<string, unknown> = {};
        try {
            parsed = JSON.parse(testPayload || "{}");
        } catch {
            setTestError("Invalid JSON in request payload");
            return;
        }
        try {
            const result = await testBrick({ id: brick.id, requestPayload: parsed });
            setTestResult(result);
        } catch (err) {
            setTestError(err instanceof Error ? err.message : "Test failed");
        }
    }, [brick, testPayload, testBrick]);

    const updateBrickStable = useCallback(
        (args: Parameters<typeof updateBrick>[0]) => updateBrick(args),
        [updateBrick]
    );

    // Sync local state when brick selection changes.
    // This is intentionally done via state (to allow local editing + debounced saves).
    useEffect(() => {
        if (!brick) return;
        setPrompt((prev) => (prev === (brick.aiPrompt ?? "") ? prev : (brick.aiPrompt ?? "")));
        setIntent((prev) => (prev === (brick.intent ?? "") ? prev : (brick.intent ?? "")));
    }, [brick]);

    // Debounce update for prompt
    useEffect(() => {
        if (!brick) return;

        const timer = setTimeout(() => {
            if (prompt !== (brick.aiPrompt || "")) {
                updateBrickStable({ id: brick.id, data: { aiPrompt: prompt } });
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [prompt, brick, updateBrickStable]);

    // Debounce update for intent
    useEffect(() => {
        if (!brick) return;

        const timer = setTimeout(() => {
            if (intent !== (brick.intent || "")) {
                updateBrickStable({ id: brick.id, data: { intent } });
            }
        }, 1000);

        return () => clearTimeout(timer);
    }, [intent, brick, updateBrickStable]);

    if (!brick) {
        return (
            <div className="flex h-full items-center justify-center p-4 text-muted-foreground text-sm">
                Select a brick to configure
            </div>
        );
    }

    type UpdatableBrickField = "type" | "inputSchema" | "outputSchema";
    const handleUpdate = (field: UpdatableBrickField, value: unknown) => {
        updateBrick({ id: brick.id, data: { [field]: value } });
    };

    return (
        <ScrollArea className="h-full">
            <div className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">Brick Configuration</h3>
                    <Badge variant="outline" className="text-xs">
                        {brick.type}
                    </Badge>
                </div>
                <Separator />

                <Tabs value={activeTab} onValueChange={setActiveTab}>
                    <TabsList className="w-full">
                        <TabsTrigger value="config" className="flex-1">
                            Config
                        </TabsTrigger>
                        <TabsTrigger value="schemas" className="flex-1">
                            Schemas
                        </TabsTrigger>
                        <TabsTrigger value="code" className="flex-1">
                            Code
                        </TabsTrigger>
                        <TabsTrigger value="test" className="flex-1">
                            Test
                        </TabsTrigger>
                    </TabsList>

                    {/* Config Tab */}
                    <TabsContent value="config" className="mt-4 space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="brick-type">Type</Label>
                            <Select
                                defaultValue={brick.type}
                                onValueChange={(val) => handleUpdate("type", val)}
                            >
                                <SelectTrigger id="brick-type">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={BrickType.DB}>Database</SelectItem>
                                    <SelectItem value={BrickType.AUTH}>Authentication</SelectItem>
                                    <SelectItem value={BrickType.LOGIC}>Logic</SelectItem>
                                    <SelectItem value={BrickType.SERVICE}>Service</SelectItem>
                                    <SelectItem value={BrickType.NOTIFICATION}>Notification</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="brick-intent">Intent</Label>
                            <Input
                                id="brick-intent"
                                placeholder="Describe what this brick does..."
                                value={intent}
                                onChange={(e) => setIntent(e.target.value)}
                            />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="ai-prompt">AI Prompt</Label>
                            <Textarea
                                id="ai-prompt"
                                placeholder="Additional instructions for AI generation..."
                                className="min-h-[100px] font-mono text-xs bg-background text-foreground"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                            />
                        </div>

                        <Button
                            className="w-full"
                            onClick={() => {
                                generateBrick(brick.id, {
                                    onSuccess: () => setActiveTab("code"),
                                });
                            }}
                            disabled={isGenerating}
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                "✨ Generate Code"
                            )}
                        </Button>
                    </TabsContent>

                    {/* Schemas Tab */}
                    <TabsContent value="schemas" className="mt-4 space-y-4">
                        <Card>
                            <CardHeader className="p-3">
                                <CardTitle className="text-xs font-medium">
                                    Input Schema
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    What this brick receives (JSON Schema)
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-3 pt-0">
                                <Textarea
                                    className="min-h-[120px] font-mono text-xs"
                                    value={JSON.stringify(brick.inputSchema, null, 2)}
                                    onChange={(e) => {
                                        try {
                                            const schema = JSON.parse(e.target.value) as unknown;
                                            handleUpdate("inputSchema", schema);
                                        } catch {
                                            // Ignore parse errors while typing
                                        }
                                    }}
                                />
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="p-3">
                                <CardTitle className="text-xs font-medium">
                                    Output Schema
                                </CardTitle>
                                <CardDescription className="text-xs">
                                    What this brick produces (JSON Schema)
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-3 pt-0">
                                <Textarea
                                    className="min-h-[120px] font-mono text-xs"
                                    value={JSON.stringify(brick.outputSchema, null, 2)}
                                    onChange={(e) => {
                                        try {
                                            const schema = JSON.parse(e.target.value) as unknown;
                                            handleUpdate("outputSchema", schema);
                                        } catch {
                                            // Ignore
                                        }
                                    }}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* Code Tab */}
                    <TabsContent value="code" className="mt-4">
                        <Card>
                            <CardHeader className="p-3">
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-xs font-medium">
                                        Generated Code
                                    </CardTitle>
                                    <Badge variant="secondary" className="text-[10px]">
                                        TypeScript
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="p-3 pt-0">
                                <Textarea
                                    readOnly
                                    className="min-h-[250px] font-mono text-xs bg-muted"
                                    value={brick.generatedCode || "// No code generated yet."}
                                />
                            </CardContent>
                        </Card>

                        <div className="mt-3 flex gap-2">
                            <Button variant="outline" size="sm" className="flex-1" onClick={() => navigator.clipboard.writeText(brick.generatedCode || "")}>
                                Copy
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="flex-1"
                                onClick={() => generateBrick(brick.id)}
                            >
                                🔄 Regenerate
                            </Button>
                        </div>
                    </TabsContent>

                    {/* Test Tab — run this brick in isolation */}
                    <TabsContent value="test" className="mt-4 space-y-3">
                        <Card>
                            <CardHeader className="p-3">
                                <CardTitle className="text-xs font-medium">Request Payload</CardTitle>
                                <CardDescription className="text-xs">
                                    JSON body passed as <code>context.req.body</code>
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="p-3 pt-0">
                                <Textarea
                                    className="min-h-[120px] font-mono text-xs"
                                    value={testPayload}
                                    onChange={(e) => setTestPayload(e.target.value)}
                                />
                            </CardContent>
                        </Card>

                        <Button
                            className="w-full"
                            onClick={handleRunTest}
                            disabled={isTesting || !brick.generatedCode}
                        >
                            {isTesting ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Running...
                                </>
                            ) : (
                                "▶ Run brick test"
                            )}
                        </Button>

                        {!brick.generatedCode && (
                            <p className="text-xs text-muted-foreground">
                                Generate code before testing.
                            </p>
                        )}

                        {testError && (
                            <p className="text-xs text-destructive">{testError}</p>
                        )}

                        {testResult && (
                            <Card>
                                <CardHeader className="p-3">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-xs font-medium">Result</CardTitle>
                                        <Badge
                                            variant={testResult.success ? "secondary" : "destructive"}
                                            className="text-[10px]"
                                        >
                                            {testResult.success ? "PASS" : "FAIL"} · {testResult.totalDurationMs}ms
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-3 pt-0 space-y-3">
                                    <div>
                                        <Label className="text-xs">Response</Label>
                                        <Textarea
                                            readOnly
                                            className="min-h-[80px] font-mono text-xs bg-muted"
                                            value={JSON.stringify(testResult.response ?? null, null, 2)}
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs">Logs</Label>
                                        <div className="rounded border bg-muted/40 p-2 text-xs font-mono max-h-[180px] overflow-auto">
                                            {testResult.logs.length === 0 ? (
                                                <p className="text-muted-foreground">No logs.</p>
                                            ) : (
                                                testResult.logs.map((l, i) => (
                                                    <div
                                                        key={i}
                                                        className={
                                                            l.level === "error"
                                                                ? "text-destructive"
                                                                : l.level === "warn"
                                                                    ? "text-yellow-600"
                                                                    : ""
                                                        }
                                                    >
                                                        [{l.level}] {l.message}
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    );
}
