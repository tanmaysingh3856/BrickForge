"use client";

import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LogEntry } from "@/services/simulation.service";

interface BrickLogsProps {
    logs: LogEntry[];
}

const statusStyles: Record<string, string> = {
    success: "border-green-500/30 bg-green-500/5",
    error: "border-destructive/30 bg-destructive/5",
    skipped: "border-muted-foreground/30 bg-muted/50",
};

const statusBadgeStyles: Record<string, string> = {
    success: "bg-green-500/10 text-green-500 border-green-500/20",
    error: "bg-destructive/10 text-destructive border-destructive/20",
    skipped: "bg-muted text-muted-foreground",
};

export function BrickLogs({ logs }: BrickLogsProps) {
    if (logs.length === 0) {
        return (
            <Card>
                <CardContent className="p-4">
                    <p className="text-sm text-muted-foreground text-center">
                        No execution logs yet. Run a simulation to see results.
                    </p>
                </CardContent>
            </Card>
        );
    }

    return (
        <ScrollArea className="h-[400px]">
            <div className="space-y-2">
                {logs.map((log, i) => (
                    <Card
                        key={`${log.brickId}-${i}`}
                        className={statusStyles[log.status]}
                    >
                        <CardHeader className="p-3 pb-0">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono text-muted-foreground">
                                        #{i + 1}
                                    </span>
                                    <Badge variant="outline" className="text-[10px]">
                                        {log.brickType}
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-muted-foreground">
                                        {log.level === "info" && log.durationMs ? `${log.durationMs}ms` : log.timestamp}
                                    </span>
                                    <Badge className={statusBadgeStyles[log.status]}>
                                        {log.status}
                                    </Badge>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent className="p-3 pt-2">
                            {/* Message (Console Log) */}
                            {log.message && (
                                <p className="text-xs font-mono mb-1 whitespace-pre-wrap">
                                    {log.message}
                                </p>
                            )}
                            {/* Error Details */}
                            {log.error && (
                                <p className="text-xs text-destructive font-mono">
                                    {log.error}
                                </p>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </div>
        </ScrollArea>
    );
}
