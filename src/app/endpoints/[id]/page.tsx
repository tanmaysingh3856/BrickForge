"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { BrickCard } from "@/components/brick/BrickCard";
import { BrickConfigPanel } from "@/components/brick/BrickConfigPanel";
import { EditorCanvas } from "@/components/canvas/EditorCanvas";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useBricks } from "@/hooks/useBricks";
import { useEditorStore } from "@/store/useEditorStore";
import { EndpointsService, type Endpoint } from "@/services/endpoints.service";
import { Loader2 } from "lucide-react";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const methodColors: Record<string, string> = {
    GET: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    POST: "bg-green-500/10 text-green-600 border-green-500/20",
    PUT: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    PATCH: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    DELETE: "bg-red-500/10 text-red-600 border-red-500/20",
};

export default function EndpointEditorPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const { bricks, isLoading, createBrick, deleteBrick, generateBrick } = useBricks(id);
    const { selectedBrickId, setSelectedBrickId } = useEditorStore();
    const [endpoint, setEndpoint] = useState<Endpoint | null>(null);

    useEffect(() => {
        EndpointsService.getById(id)
            .then(setEndpoint)
            .catch(() => { });
    }, [id]);

    const handleAddBrick = () => {
        createBrick(
            { type: "LOGIC", intent: "New Brick" },
            {
                onSuccess: (brick) => {
                    setSelectedBrickId(brick.id);
                },
            }
        );
    };

    return (
        <div className="flex h-screen flex-col">
            <Header />

            {/* Editor Toolbar */}
            <div className="flex h-12 items-center justify-between border-b bg-background px-4">
                <div className="flex items-center gap-3">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/dashboard">← Back</Link>
                    </Button>
                    <Separator orientation="vertical" className="h-6" />
                    {endpoint ? (
                        <>
                            <Badge className={methodColors[endpoint.method] ?? ""}>{endpoint.method}</Badge>
                            <span className="text-sm font-mono text-muted-foreground">
                                {endpoint.route}
                            </span>
                            <Badge variant="secondary" className="text-xs">
                                v{endpoint.version}
                            </Badge>
                        </>
                    ) : (
                        <span className="text-sm text-muted-foreground">Loading...</span>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/endpoints/${id}/simulator`}>▶ Simulate</Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Run endpoint simulation</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="sm" asChild>
                                <Link href={`/endpoints/${id}/settings`}>⚙ Settings</Link>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Endpoint settings</TooltipContent>
                    </Tooltip>
                    <Button size="sm">Save</Button>
                </div>
            </div>

            {/* Three-panel layout */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left: Brick List */}
                <div className="flex w-64 flex-col border-r bg-background">
                    <div className="flex items-center justify-between p-3">
                        <h2 className="text-sm font-semibold">Bricks</h2>
                        <Select defaultValue="all">
                            <SelectTrigger className="h-7 w-20 text-xs">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All</SelectItem>
                                <SelectItem value="db">DB</SelectItem>
                                <SelectItem value="auth">Auth</SelectItem>
                                <SelectItem value="logic">Logic</SelectItem>
                                <SelectItem value="service">Service</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Separator />
                    <ScrollArea className="flex-1 p-3">
                        {isLoading ? (
                            <div className="flex justify-center p-4">
                                <Loader2 className="h-4 w-4 animate-spin" />
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {bricks?.map((brick, index) => (
                                    <div key={brick.id} onClick={() => setSelectedBrickId(brick.id)}>
                                        <BrickCard
                                            brick={brick}
                                            index={index}
                                            isSelected={selectedBrickId === brick.id}
                                            onRemove={() => {
                                                if (confirm("Delete this brick?")) {
                                                    deleteBrick(brick.id);
                                                }
                                            }}
                                            onGenerate={() => generateBrick(brick.id)}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                        <Separator className="my-3" />
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full border-dashed border"
                            onClick={handleAddBrick}
                        >
                            + Add Brick
                        </Button>
                    </ScrollArea>
                </div>

                {/* Center: Visual Canvas */}
                <div className="flex-1 bg-muted/20">
                    <EditorCanvas bricks={bricks || []} />
                </div>

                {/* Right: Config Panel */}
                <div className="w-80 border-l bg-background">
                    <BrickConfigPanel endpointId={id} />
                </div>
            </div>
        </div>
    );
}
