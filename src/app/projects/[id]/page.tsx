
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowLeft, MoreVertical, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";
import { ProjectsService, Project } from "@/services/projects.service";
import { EndpointsService, Endpoint } from "@/services/endpoints.service";
import { CreateEndpointDialog } from "@/components/project/CreateEndpointDialog";
import { useAuthStore } from "@/store/useAuthStore";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function ProjectDetailsPage() {
    const params = useParams();
    const projectId = params.id as string;
    const router = useRouter();
    const { accessToken } = useAuthStore();

    const [project, setProject] = useState<Project | null>(null);
    const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
    const [loading, setLoading] = useState(true);

    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const fetchData = useCallback(async () => {
        if (!accessToken) return;
        try {
            setLoading(true);
            const [proj, ends] = await Promise.all([
                ProjectsService.get(accessToken!, projectId),
                EndpointsService.list(projectId),
            ]);
            setProject(proj);
            setEndpoints(ends);
        } catch {
            toast.error("Failed to load project details");
            router.push("/dashboard");
        } finally {
            setLoading(false);
        }
    }, [accessToken, projectId, router]);

    useEffect(() => {
        if (!accessToken) return;
        void fetchData();
    }, [accessToken, fetchData]);

    async function handleCreateEndpoint(data: { route: string; method: string; description?: string }) {
        try {
            const newEndpoint = await EndpointsService.create({
                projectId,
                ...data,
            });
            setEndpoints([newEndpoint, ...endpoints]);
            toast.success("Endpoint created successfully");
        } catch {
            toast.error("Failed to create endpoint");
        }
    }

    async function handleDeleteEndpoint(id: string) {
        if (!confirm("Are you sure? This will delete all bricks too.")) return;
        try {
            await EndpointsService.delete(id);
            setEndpoints(endpoints.filter(e => e.id !== id));
            toast.success("Endpoint deleted");
        } catch {
            toast.error("Failed to delete endpoint");
        }
    }

    async function handleDuplicateEndpoint(id: string) {
        try {
            const duplicated = await EndpointsService.duplicate(id);
            setEndpoints([duplicated, ...endpoints]);
            toast.success("Endpoint duplicated");
        } catch {
            toast.error("Failed to duplicate endpoint");
        }
    }

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (!project) return null;

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
                    <div className="mb-6">
                        <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")} className="mb-2 pl-0">
                            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
                        </Button>
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold tracking-tight">{project.name}</h1>
                                <p className="text-sm text-muted-foreground">{project.description}</p>
                            </div>
                            <Button onClick={() => setIsCreateOpen(true)}>+ New Endpoint</Button>
                        </div>
                    </div>

                    <Separator className="mb-6" />

                    <h2 className="text-lg font-semibold mb-4">Endpoints ({endpoints.length})</h2>

                    {endpoints.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">
                            No endpoints yet. Create one to get started!
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {endpoints.map((endpoint) => (
                                <Card key={endpoint.id} className="transition-all hover:bg-accent/5">
                                    <div className="flex items-center justify-between p-4">
                                        <div className="flex items-center gap-4">
                                            <Badge variant={getMethodBadgeVariant(endpoint.method)}>
                                                {endpoint.method}
                                            </Badge>
                                            <div className="flex flex-col">
                                                <span className="font-mono text-sm font-medium">{endpoint.route}</span>
                                                {endpoint.description && (
                                                    <span className="text-xs text-muted-foreground">{endpoint.description}</span>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="outline" asChild>
                                                <Link href={`/endpoints/${endpoint.id}`}>
                                                    Open Editor
                                                </Link>
                                            </Button>

                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon">
                                                        <MoreVertical className="h-4 w-4" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleDuplicateEndpoint(endpoint.id)}>
                                                        <Copy className="mr-2 h-4 w-4" /> Duplicate
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDeleteEndpoint(endpoint.id)} className="text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}

                    <CreateEndpointDialog
                        open={isCreateOpen}
                        onOpenChange={setIsCreateOpen}
                        onSubmit={handleCreateEndpoint}
                    />
                </main>
            </div>
        </div>
    );
}

function getMethodBadgeVariant(method: string): "default" | "secondary" | "destructive" | "outline" {
    switch (method) {
        case "GET": return "default"; // Blue/Black
        case "POST": return "secondary"; // Green-ish usually? Or use custom class
        case "DELETE": return "destructive";
        default: return "outline";
    }
}
