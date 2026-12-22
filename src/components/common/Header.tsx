"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header() {
    const router = useRouter();
    const pathname = usePathname();
    const { user, logout } = useAuthStore();
    const isEditorPage = pathname.startsWith("/endpoints/") && pathname !== "/endpoints";

    function handleSignOut() {
        logout();
        router.push("/login");
    }

    return (
        <header className="flex h-14 items-center justify-between border-b bg-background px-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard" className="flex items-center">
                    <Image
                        src="/logo-transparent.png"
                        alt="BrickForge"
                        width={160}
                        height={32}
                        className="h-8 w-auto object-contain"
                        priority
                    />
                </Link>
                {isEditorPage && (
                    <>
                        <Separator orientation="vertical" className="h-6" />
                        <nav className="flex items-center gap-1">
                            <Button variant={pathname.startsWith("/dashboard") ? "secondary" : "ghost"} size="sm" asChild>
                                <Link href="/dashboard">Dashboard</Link>
                            </Button>
                            <Button variant={pathname.startsWith("/endpoints") ? "secondary" : "ghost"} size="sm" asChild>
                                <Link href="/endpoints">Endpoints</Link>
                            </Button>
                        </nav>
                    </>
                )}
            </div>
            <div className="flex items-center gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="gap-2">
                            {user?.avatarUrl ? (
                                <Image
                                    src={user.avatarUrl}
                                    alt="Avatar"
                                    width={24}
                                    height={24}
                                    className="h-6 w-6 rounded-full object-cover"
                                />
                            ) : (
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
                                    {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                                </div>
                            )}
                            <span className="text-sm font-medium">
                                {user?.name || user?.email || "Account"}
                            </span>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                            <Link href="/profile">Profile</Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={handleSignOut}>
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
