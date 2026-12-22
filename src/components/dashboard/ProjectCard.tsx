import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Project } from "@/services/projects.service";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2, Edit } from "lucide-react";

interface ProjectCardProps {
    project: Project;
    onEdit: (project: Project) => void;
    onDelete: (project: Project) => void;
}

export function ProjectCard({ project, onEdit, onDelete }: ProjectCardProps) {
    return (
        <Card className="transition-shadow hover:shadow-md flex flex-col">
            <CardHeader>
                <div className="flex items-start justify-between">
                    <CardTitle className="text-lg truncate pr-2" title={project.name}>
                        {project.name}
                    </CardTitle>
                    <Badge variant="secondary" className="shrink-0">
                        {project._count?.endpoints || 0} endpoints
                    </Badge>
                </div>
                <CardDescription className="line-clamp-2 min-h-[40px]">
                    {project.description || "No description"}
                </CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-xs text-muted-foreground">
                    Updated {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
                </p>
            </CardContent>
            <CardFooter className="gap-2 pt-2">
                <Button variant="default" size="sm" asChild className="flex-1">
                    <Link href={`/projects/${project.id}`}>Open Project</Link>
                </Button>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="icon" className="h-9 w-9">
                            <MoreVertical className="h-4 w-4" />
                            <span className="sr-only">Menu</span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onEdit(project)}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(project)}
                            className="text-destructive focus:text-destructive"
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </CardFooter>
        </Card>
    );
}
