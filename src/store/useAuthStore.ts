"use client";

import { create } from "zustand";
import { apiClient } from "@/services/api";
import { authService } from "@/services/auth.service";

interface User {
    id: string;
    email: string;
    plan: string;
    name: string | null;
    avatarUrl: string | null;
}

interface AuthState {
    user: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    isLoading: boolean;
    error: string | null;

    setAuth: (user: User, accessToken: string, refreshToken: string) => void;
    setUser: (user: User) => void;
    setError: (error: string | null) => void;
    setLoading: (loading: boolean) => void;
    logout: () => void;
    isAuthenticated: () => boolean;
    fetchUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    accessToken: typeof window !== "undefined" ? localStorage.getItem("accessToken") : null,
    refreshToken: typeof window !== "undefined" ? localStorage.getItem("refreshToken") : null,
    isLoading: false,
    error: null,

    setAuth: (user, accessToken, refreshToken) => {
        if (!accessToken || accessToken === "undefined" || accessToken === "null") {
            console.error("Attempted to set invalid access token:", accessToken);
            return;
        }
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        apiClient.setToken(accessToken);
        set({ user, accessToken, refreshToken, error: null });
    },

    setUser: (user) => set({ user }),

    setError: (error) => set({ error, isLoading: false }),

    setLoading: (isLoading) => set({ isLoading }),

    logout: () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
        apiClient.setToken(null);
        set({ user: null, accessToken: null, refreshToken: null });
    },

    isAuthenticated: () => {
        const token = get().accessToken;
        return !!token && token !== "undefined" && token !== "null";
    },

    fetchUser: async () => {
        const { accessToken } = get();
        if (!accessToken || accessToken === "undefined" || accessToken === "null") return;

        set({ isLoading: true, error: null });
        try {
            apiClient.setToken(accessToken);
            const user = await authService.getCurrentUser();
            set({ user, isLoading: false });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Failed to fetch user";
            set({ error: message, isLoading: false });
            if (message.includes("401")) {
                get().logout();
            }
        }
    },
}));

// Initialize token from local storage if available
if (typeof window !== "undefined") {
    const token = localStorage.getItem("accessToken");
    if (token && token !== "undefined" && token !== "null") {
        apiClient.setToken(token);
    } else {
        // Clean up invalid token if found
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
    }
}
