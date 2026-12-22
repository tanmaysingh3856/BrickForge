"use client";

import { use } from "react";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export default function EndpointSettingsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);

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
                        /api/users/:id
                    </span>
                    <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20">
                        Settings
                    </Badge>
                </div>
                <Button size="sm">Save Changes</Button>
            </div>

            {/* Settings Panels */}
            <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
                <div className="mx-auto max-w-2xl space-y-6">
                    {/* Route Configuration */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Route Configuration</CardTitle>
                            <CardDescription>
                                Define the HTTP method and URL pattern for this endpoint
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="method">HTTP Method</Label>
                                <Select defaultValue="GET">
                                    <SelectTrigger id="method">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="GET">GET</SelectItem>
                                        <SelectItem value="POST">POST</SelectItem>
                                        <SelectItem value="PUT">PUT</SelectItem>
                                        <SelectItem value="PATCH">PATCH</SelectItem>
                                        <SelectItem value="DELETE">DELETE</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="route">Route Path</Label>
                                <Input
                                    id="route"
                                    defaultValue="/api/users/:id"
                                    className="font-mono"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* Versioning */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Versioning</CardTitle>
                            <CardDescription>
                                Manage endpoint versions and rollback capability
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="version">Current Version</Label>
                                <Input id="version" type="number" defaultValue="1" />
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox id="auto-increment" />
                                <Label htmlFor="auto-increment" className="text-sm">
                                    Auto-increment version on save
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Export Settings */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Export Settings</CardTitle>
                            <CardDescription>
                                Configure how this endpoint is exported
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="target">Export Target</Label>
                                <Select defaultValue="express">
                                    <SelectTrigger id="target">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="express">Express.js</SelectItem>
                                        <SelectItem value="fastapi">FastAPI</SelectItem>
                                        <SelectItem value="nestjs">NestJS</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox id="openapi" defaultChecked />
                                <Label htmlFor="openapi" className="text-sm">
                                    Include OpenAPI spec
                                </Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <Checkbox id="tests" />
                                <Label htmlFor="tests" className="text-sm">
                                    Generate unit tests
                                </Label>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Danger Zone */}
                    <Card className="border-destructive/50">
                        <CardHeader>
                            <CardTitle className="text-destructive">Danger Zone</CardTitle>
                            <CardDescription>
                                Irreversible actions for this endpoint
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium">Delete Endpoint</p>
                                    <p className="text-xs text-muted-foreground">
                                        Permanently remove this endpoint and all its bricks
                                    </p>
                                </div>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button variant="destructive" size="sm">
                                            Delete
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Delete Endpoint</DialogTitle>
                                            <DialogDescription>
                                                This action cannot be undone. This will permanently
                                                delete this endpoint and all associated bricks.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <DialogFooter>
                                            <Button variant="outline">Cancel</Button>
                                            <Button variant="destructive">Delete Permanently</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
