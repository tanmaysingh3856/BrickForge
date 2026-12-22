"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { SimulatorPanel } from "@/components/simulator/SimulatorPanel";
import { BrickLogs } from "@/components/brick/BrickLogs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { simulationService, SimulationHistoryItem, SimulationResult } from "@/services/simulation.service";
import { brickService } from "@/services/brickService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Brick } from "@/types";

type RunMode = "sync" | "async";

export default function SimulatorPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const [requestBody, setRequestBody] = useState("{}");
    const [response, setResponse] = useState<SimulationResult | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<"logs" | "history">("logs");

    const [history, setHistory] = useState<SimulationHistoryItem[]>([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);
    const [bricks, setBricks] = useState<Brick[]>([]);

    const [exampleKey, setExampleKey] = useState("auto");
    const [runMode, setRunMode] = useState<RunMode>("async");
    const [jobStatus, setJobStatus] = useState<string | null>(null);

    const handleRunSimulation = async () => {
        try {
            setIsLoading(true);
            setJobStatus(null);
            let payload = {};
            try {
                payload = JSON.parse(requestBody);
            } catch {
                toast.error("Invalid JSON payload");
                setIsLoading(false);
                return;
            }

            let result: SimulationResult;

            if (runMode === "async") {
                setJobStatus("Queueing…");
                const { jobId } = await simulationService.enqueue(id, payload);
                setJobStatus(`Queued (job #${jobId}). Waiting for worker…`);

                const final = await simulationService.pollJob(jobId, { intervalMs: 1000, timeoutMs: 60_000 });

                if (final.state === "failed" || !final.simulation) {
                    toast.error(final.failedReason ?? "Simulation failed");
                    setIsLoading(false);
                    setJobStatus(null);
                    return;
                }

                const sim = final.simulation;
                result = {
                    id: sim.id,
                    endpointId: sim.endpointId,
                    requestPayload: sim.requestPayload,
                    responsePayload: sim.responsePayload,
                    statusCode: 200,
                    logs: sim.logs,
                    chainWarnings: [],
                    success: sim.success,
                    totalDurationMs: sim.totalDurationMs,
                };
            } else {
                result = await simulationService.run(id, payload);
            }

            setResponse(result);

            if (result.success) {
                toast.success(runMode === "async" ? "Async simulation completed" : "Simulation completed");
            } else {
                toast.error("Simulation failed");
            }
        } catch (error) {
            console.error(error);
            toast.error(error instanceof Error ? error.message : "Failed to run simulation");
        } finally {
            setIsLoading(false);
            setJobStatus(null);
        }
    };

    const prettyEndpointId = useMemo(() => id.substring(0, 8), [id]);

    const loadBricks = async () => {
        try {
            const list = await brickService.list(id);
            setBricks(list);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load bricks for examples");
        }
    };

    const loadHistory = async () => {
        try {
            setIsHistoryLoading(true);
            const items = await simulationService.getHistory(id);
            setHistory(items);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load simulation history");
        } finally {
            setIsHistoryLoading(false);
        }
    };

    useEffect(() => {
        void loadBricks();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    useEffect(() => {
        if (activeTab !== "history") return;
        if (history.length > 0) return;
        void loadHistory();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab]);

    const buildExamplePayload = (key: string) => {
        const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
        const detectKeyFromGeneratedCode = (): string => {
            const code = (bricks.find((b) => (b.generatedCode ?? "").trim().length > 0)?.generatedCode ?? "").toLowerCase();
            if (!code) return "logic";

            // Auth-like: expects access token and calls /auth/me
            if (code.includes("accesstoken") || code.includes("/auth/me")) return "auth";

            // DB-like: writes via /projects (common write path) or mentions prisma (shouldn't be used in sandbox)
            if (code.includes("/projects") || code.includes("prisma.")) return "db";

            // Service-like: mentions endpointId or history endpoint or a URL input
            if (code.includes("endpointid") || code.includes("/simulation/history") || code.includes("url")) return "service";

            // Notification-like: webhook-ish
            if (code.includes("webhook") || code.includes("slack") || code.includes("sms") || code.includes("email")) return "notification";

            return "logic";
        };

        const resolveKey = key === "auto" ? detectKeyFromGeneratedCode() : key;

        switch (resolveKey) {
            case "empty":
                return {};
            case "auth":
                return { accessToken: token ?? "" };
            case "service":
                return { endpointId: id };
            case "db":
                return { accessToken: token ?? "", name: "Project from example" };
            case "notification":
                return {
                    webhookUrl: "https://example.com/webhook",
                    message: "Hello from BrickForge simulation example",
                };
            case "logic":
            default:
                return { input: "hello" };
        }
    };

    const loadExample = () => {
        const payload = buildExamplePayload(exampleKey);
        setRequestBody(JSON.stringify(payload, null, 2));
        toast.success("Loaded example payload");
    };

    const runExample = async () => {
        loadExample();
        await handleRunSimulation();
        void loadHistory();
        setActiveTab("logs");
    };

    return (
        <div className="flex h-screen flex-col">
            <Header />

            {/* Toolbar */}
            <div className="flex h-12 items-center justify-between border-b bg-background px-4">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href={`/endpoints/${id}`}>← Editor</Link>
                    </Button>
                    <Separator orientation="vertical" className="h-6" />
                    <Badge variant="outline">GET</Badge>
                    <span className="text-sm font-mono text-muted-foreground">
                        /api/endpoints/{prettyEndpointId}...
                    </span>
                    <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20">
                        Simulator
                    </Badge>
                    {jobStatus && (
                        <Badge variant="outline" className="text-[10px]">
                            {jobStatus}
                        </Badge>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Select value={runMode} onValueChange={(v) => setRunMode(v as RunMode)}>
                        <SelectTrigger className="h-8 w-36 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="async">Async (queue)</SelectItem>
                            <SelectItem value="sync">Sync (inline)</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button size="sm" onClick={handleRunSimulation} disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                {runMode === "async" ? "Queued…" : "Running..."}
                            </>
                        ) : (
                            "▶ Run Simulation"
                        )}
                    </Button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left: Request/Response */}
                <div className="flex-1 overflow-y-auto p-6">
                    <SimulatorPanel
                        requestBody={requestBody}
                        setRequestBody={setRequestBody}
                        response={response}
                        exampleKey={exampleKey}
                        setExampleKey={setExampleKey}
                        onLoadExample={loadExample}
                        onRunExample={runExample}
                        isRunning={isLoading}
                    />
                </div>

                {/* Right: Execution Logs */}
                <div className="w-96 border-l bg-background">
                    <div className="p-4">
                        <h3 className="text-sm font-semibold mb-3">Execution Trace</h3>
                        <Separator className="mb-3" />
                    </div>

                    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "logs" | "history")} className="px-4">
                        <TabsList className="w-full">
                            <TabsTrigger value="logs" className="flex-1">
                                Logs
                            </TabsTrigger>
                            <TabsTrigger value="history" className="flex-1">
                                History
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="logs" className="mt-3">
                            <BrickLogs
                                logs={response?.logs || []}
                            />
                        </TabsContent>
                        <TabsContent value="history" className="mt-3">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-muted-foreground">
                                        Last {Math.min(history.length, 20)} runs
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={loadHistory}
                                        disabled={isHistoryLoading}
                                    >
                                        {isHistoryLoading ? "Loading..." : "Refresh"}
                                    </Button>
                                </div>

                                {history.length === 0 ? (
                                    <Card>
                                        <CardContent className="p-4">
                                            <p className="text-sm text-muted-foreground">
                                                No simulation history yet
                                            </p>
                                        </CardContent>
                                    </Card>
                                ) : (
                                    <div className="space-y-2">
                                        {history.map((item) => (
                                            <Card key={item.id}>
                                                <CardHeader className="p-3 pb-0">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <div className="flex items-center gap-2">
                                                            <Badge
                                                                className={
                                                                    item.success
                                                                        ? "bg-green-500/10 text-green-500 border-green-500/20"
                                                                        : "bg-red-500/10 text-red-500 border-red-500/20"
                                                                }
                                                            >
                                                                {item.success ? "success" : "error"}
                                                            </Badge>
                                                            <span className="text-[10px] text-muted-foreground">
                                                                {new Date(item.createdAt).toLocaleString()}
                                                            </span>
                                                        </div>
                                                        <Badge variant="outline" className="text-[10px]">
                                                            {item.totalDurationMs}ms
                                                        </Badge>
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="p-3 pt-2">
                                                    <div className="flex flex-wrap gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => {
                                                                setRequestBody(JSON.stringify(item.requestPayload ?? {}, null, 2));
                                                                toast.success("Loaded request payload");
                                                            }}
                                                        >
                                                            Use request
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => {
                                                                setResponse({
                                                                    id: item.id,
                                                                    endpointId: item.endpointId,
                                                                    requestPayload: item.requestPayload,
                                                                    responsePayload: item.responsePayload,
                                                                    statusCode: 200,
                                                                    logs: item.logs,
                                                                    success: item.success,
                                                                    totalDurationMs: item.totalDurationMs,
                                                                });
                                                                setActiveTab("logs");
                                                            }}
                                                        >
                                                            View logs
                                                        </Button>
                                                        <Button
                                                            size="sm"
                                                            onClick={async () => {
                                                                setRequestBody(JSON.stringify(item.requestPayload ?? {}, null, 2));
                                                                await handleRunSimulation();
                                                                void loadHistory();
                                                            }}
                                                        >
                                                            Rerun
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    );
}
