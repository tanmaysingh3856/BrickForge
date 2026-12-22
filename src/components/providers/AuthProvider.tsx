"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const { user, accessToken, fetchUser } = useAuthStore();

    useEffect(() => {
        if (accessToken && !user) {
            fetchUser();
        }
    }, [accessToken, user, fetchUser]);

    return <>{children}</>;
}
