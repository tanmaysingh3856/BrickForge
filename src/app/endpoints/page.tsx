"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/useAuthStore";
import { ProjectsService } from "@/services/projects.service";
import { EndpointsService, type Endpoint } from "@/services/endpoints.service";

interface EndpointWithProject extends Endpoint {
    projectName: string;
}

export default function EndpointsListPage() {
    const router = useRouter();
    const { accessToken } = useAuthStore();
    const [endpoints, setEndpoints] = useState<EndpointWithProject[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchAllEndpoints = useCallback(async () => {
        if (!accessToken) return;
        try {
            setLoading(true);
            const projects = await ProjectsService.list(accessToken);

            const allEndpoints: EndpointWithProject[] = [];
            for (const project of projects) {
                const projectEndpoints = await EndpointsService.list(project.id);
                allEndpoints.push(
                    ...projectEndpoints.map((ep) => ({
                        ...ep,
                        projectName: project.name,
                    }))
                );
            }

            // Sort by most recently updated
            allEndpoints.sort(
                (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            );

            setEndpoints(allEndpoints);
        } catch {
            toast.error("Failed to fetch endpoints");
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    useEffect(() => {
        if (!accessToken) {
            router.push("/login");
            return;
        }
        void fetchAllEndpoints();
    }, [accessToken, fetchAllEndpoints, router]);

    function getMethodColor(method: string) {
        switch (method) {
            case "GET": return "bg-blue-500/10 text-blue-600 border-blue-500/20";
            case "POST": return "bg-green-500/10 text-green-600 border-green-500/20";
            case "PUT": return "bg-amber-500/10 text-amber-600 border-amber-500/20";
            case "PATCH": return "bg-orange-500/10 text-orange-600 border-orange-500/20";
            case "DELETE": return "bg-red-500/10 text-red-600 border-red-500/20";
            default: return "bg-muted text-muted-foreground";
        }
    }

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold tracking-tight">All Endpoints</h1>
                        <p className="text-sm text-muted-foreground">
                            Browse and manage endpoints across all projects
                        </p>
                    </div>

                    <Separator className="mb-6" />

                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : endpoints.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <p className="text-muted-foreground mb-4">
                                No endpoints found. Create a project first, then add endpoints.
                            </p>
                            <Button asChild>
                                <Link href="/dashboard">Go to Dashboard</Link>
                            </Button>
                        </div>
                    ) : (
                        <div className="grid gap-3">
                            {endpoints.map((endpoint) => (
                                <Card
                                    key={endpoint.id}
                                    className="transition-all hover:shadow-sm hover:bg-accent/5"
                                >
                                    <div className="flex items-center justify-between p-4">
                                        <div className="flex items-center gap-4">
                                            <Badge className={getMethodColor(endpoint.method)}>
                                                {endpoint.method}
                                            </Badge>
                                            <div className="flex flex-col">
                                                <span className="font-mono text-sm font-medium">
                                                    {endpoint.route}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {endpoint.projectName} · v{endpoint.version}
                                                    {endpoint._count?.bricks
                                                        ? ` · ${endpoint._count.bricks} bricks`
                                                        : ""}
                                                </span>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="outline" asChild>
                                            <Link href={`/endpoints/${endpoint.id}`}>
                                                Open Editor
                                                <ArrowRight className="ml-2 h-3 w-3" />
                                            </Link>
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
