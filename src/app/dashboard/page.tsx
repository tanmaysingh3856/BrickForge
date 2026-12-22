"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ProjectDialog } from "@/components/dashboard/CreateProjectDialog";
import { ProjectCard } from "@/components/dashboard/ProjectCard";
import { ProjectsService, Project } from "@/services/projects.service";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DashboardPage() {
    const router = useRouter();
    const { accessToken } = useAuthStore();

    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    // Dialog states
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);

    const fetchProjects = useCallback(async () => {
        if (!accessToken) return;
        try {
            setLoading(true);
            const data = await ProjectsService.list(accessToken);
            setProjects(data);
        } catch {
            toast.error("Failed to fetch projects");
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    useEffect(() => {
        if (!accessToken) {
            router.push("/login");
            return;
        }
        void fetchProjects();
    }, [accessToken, fetchProjects, router]);

    async function handleCreate(data: { name: string; description: string }) {
        try {
            const newProject = await ProjectsService.create(accessToken!, data);
            setProjects([newProject, ...projects]);
            toast.success("Project created successfully");
        } catch (error) {
            toast.error("Failed to create project");
            throw error;
        }
    }

    async function handleUpdate(data: { name: string; description: string }) {
        if (!selectedProject) return;
        try {
            const updatedProject = await ProjectsService.update(accessToken!, selectedProject.id, data);
            setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
            toast.success("Project updated successfully");
            setIsEditOpen(false);
            setSelectedProject(null);
        } catch (error) {
            toast.error("Failed to update project");
            throw error;
        }
    }

    async function handleDelete(project: Project) {
        if (!confirm("Are you sure you want to delete this project?")) return;
        try {
            await ProjectsService.delete(accessToken!, project.id);
            setProjects(projects.filter(p => p.id !== project.id));
            toast.success("Project deleted successfully");
        } catch {
            toast.error("Failed to delete project");
        }
    }

    function openEditDialog(project: Project) {
        setSelectedProject(project);
        setIsEditOpen(true);
    }

    return (
        <div className="flex h-screen flex-col">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar />
                <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
                            <p className="text-sm text-muted-foreground">
                                Manage your API projects and endpoints
                            </p>
                        </div>
                        <Button onClick={() => setIsCreateOpen(true)}>+ New Project</Button>
                    </div>

                    <Separator className="mb-6" />

                    {loading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <p className="text-muted-foreground mb-4">You haven&apos;t created any projects yet.</p>
                            <Button onClick={() => setIsCreateOpen(true)}>Create your first project</Button>
                        </div>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {projects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    onEdit={openEditDialog}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                    )}

                    {/* Create Dialog */}
                    <ProjectDialog
                        open={isCreateOpen}
                        onOpenChange={setIsCreateOpen}
                        onSubmit={handleCreate}
                    />

                    {/* Edit Dialog */}
                    {selectedProject && (
                        <ProjectDialog
                            key={selectedProject.id} // Re-mount to reset state
                            open={isEditOpen}
                            onOpenChange={(open) => {
                                setIsEditOpen(open);
                                if (!open) setSelectedProject(null);
                            }}
                            onSubmit={handleUpdate}
                            initialData={{
                                name: selectedProject.name,
                                description: selectedProject.description || ""
                            }}
                            title="Edit Project"
                            submitLabel="Save Changes"
                        />
                    )}
                </main>
            </div>
        </div>
    );
}
