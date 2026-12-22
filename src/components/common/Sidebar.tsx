"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: "📊" },
    { label: "Endpoints", href: "/endpoints", icon: "🔗" },
];

export function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <aside className="flex w-56 flex-col border-r bg-background">
            <ScrollArea className="flex-1 px-3 py-4">
                <div className="space-y-1">
                    {navItems.map((item) => (
                        <Button
                            key={item.href}
                            variant={pathname.startsWith(item.href) ? "secondary" : "ghost"}
                            size="sm"
                            className="w-full justify-start gap-2"
                            asChild
                        >
                            <Link href={item.href}>
                                <span>{item.icon}</span>
                                {item.label}
                            </Link>
                        </Button>
                    ))}
                </div>
                <Separator className="my-4" />
                <div className="px-2">
                    <p className="text-xs font-medium text-muted-foreground mb-2">
                        Quick Actions
                    </p>
                    <div className="space-y-1">
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full justify-start"
                            onClick={() => router.push("/dashboard")}
                        >
                            + New Project
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            className="w-full justify-start"
                            onClick={() => router.push("/endpoints")}
                        >
                            🔗 All Endpoints
                        </Button>
                    </div>
                </div>
            </ScrollArea>
        </aside>
    );
}
