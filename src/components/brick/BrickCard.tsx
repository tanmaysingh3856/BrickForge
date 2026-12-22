"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Card,
    CardContent,
    CardHeader,
} from "@/components/ui/card";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

import { Brick } from "@/types";

interface BrickCardProps {
    brick: Brick;
    index: number;
    isSelected?: boolean;
    onSelect?: () => void;
    onRemove?: () => void;
    onGenerate?: () => void;
}

const typeColors: Record<string, string> = {
    db: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
    auth: "bg-amber-500/10 text-amber-500 border-amber-500/20",
    service: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    logic: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    notification: "bg-pink-500/10 text-pink-500 border-pink-500/20",
};

export function BrickCard({
    brick,
    index,
    isSelected = false,
    onSelect,
    onRemove,
    onGenerate,
}: BrickCardProps) {
    return (
        <Card
            className={`cursor-pointer transition-all ${isSelected
                ? "ring-2 ring-primary shadow-md"
                : "hover:shadow-sm hover:border-muted-foreground/30"
                }`}
            onClick={onSelect}
        >
            <CardHeader className="p-3 pb-0">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold bg-muted text-muted-foreground">
                            {index + 1}
                        </span>
                        <Badge className={typeColors[brick.type] ?? ""}>{brick.type}</Badge>
                    </div>
                    <div className="flex items-center gap-1">
                        {brick.isLocked && (
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Badge variant="outline" className="text-[10px] px-1.5">
                                        🔒
                                    </Badge>
                                </TooltipTrigger>
                                <TooltipContent>Brick is locked</TooltipContent>
                            </Tooltip>
                        )}
                        {brick.generatedCode && (
                            <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 border-green-500/30 text-green-500"
                            >
                                ✓
                            </Badge>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-3 pt-2">
                <p className="text-xs text-muted-foreground line-clamp-2">
                    {brick.intent}
                </p>
                <div className="mt-2 flex gap-1">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 px-2 text-[10px]"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onGenerate?.();
                                }}
                            >
                                ✨ Generate
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>Generate code with AI</TooltipContent>
                    </Tooltip>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-[10px] text-destructive hover:text-destructive"
                        onClick={(e) => {
                            e.stopPropagation();
                            onRemove?.();
                        }}
                    >
                        ✕
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
