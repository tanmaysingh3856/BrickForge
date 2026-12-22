"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { SimulationResult } from "@/services/simulation.service";

interface SimulatorPanelProps {
    requestBody: string;
    setRequestBody: (value: string) => void;
    response?: SimulationResult | null;
    exampleKey: string;
    setExampleKey: (value: string) => void;
    onLoadExample: () => void;
    onRunExample: () => void;
    isRunning?: boolean;
}

export function SimulatorPanel({
    requestBody,
    setRequestBody,
    response,
    exampleKey,
    setExampleKey,
    onLoadExample,
    onRunExample,
    isRunning,
}: SimulatorPanelProps) {
    return (
        <div className="space-y-6">
            {/* Request Panel */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Request</CardTitle>
                        <div className="flex items-center gap-2">
                            <Select defaultValue="json">
                                <SelectTrigger className="h-7 w-24 text-xs">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="json">JSON</SelectItem>
                                    <SelectItem value="form">Form Data</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <CardDescription>
                        Define the request payload for simulation
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-3">
                        <div className="flex flex-wrap items-end gap-2">
                            <div className="grid gap-1">
                                <Label className="text-xs">Examples</Label>
                                <Select value={exampleKey} onValueChange={setExampleKey}>
                                    <SelectTrigger className="h-8 w-56 text-xs">
                                        <SelectValue placeholder="Select example" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="auto">Auto (based on first brick)</SelectItem>
                                        <SelectItem value="empty">Empty `{}`</SelectItem>
                                        <SelectItem value="logic">Logic example</SelectItem>
                                        <SelectItem value="auth">Auth example (accessToken)</SelectItem>
                                        <SelectItem value="service">Service example (endpointId)</SelectItem>
                                        <SelectItem value="db">DB example (accessToken + name)</SelectItem>
                                        <SelectItem value="notification">Notification example (webhook)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <Button type="button" variant="outline" size="sm" onClick={onLoadExample}>
                                Load example
                            </Button>
                            <Button type="button" size="sm" onClick={onRunExample} disabled={!!isRunning}>
                                {isRunning ? "Running..." : "Run example"}
                            </Button>
                        </div>

                        <div className="grid gap-2">
                            <Label className="text-xs">Body (JSON)</Label>
                            <Textarea
                                className="min-h-[120px] font-mono text-xs"
                                value={requestBody}
                                onChange={(e) => setRequestBody(e.target.value)}
                                placeholder="{}"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Response Panel */}
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-base">Response</CardTitle>
                        {response && (
                            <div className="flex items-center gap-2">
                                <Badge
                                    className={
                                        response.success
                                            ? "bg-green-500/10 text-green-500 border-green-500/20"
                                            : "bg-red-500/10 text-red-500 border-red-500/20"
                                    }
                                >
                                    {response.statusCode} {response.success ? "OK" : "Error"}
                                </Badge>
                                <Badge variant="outline" className="text-[10px]">
                                    {response.totalDurationMs}ms
                                </Badge>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <Textarea
                        readOnly
                        className="min-h-[150px] font-mono text-xs bg-muted"
                        value={
                            response
                                ? JSON.stringify(response.responsePayload, null, 2)
                                : "// Run simulation to see response"
                        }
                    />
                </CardContent>
            </Card>
        </div>
    );
}
