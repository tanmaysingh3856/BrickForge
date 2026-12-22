import { apiClient } from "./api";

interface User {
    id: string;
    email: string;
    plan: string;
    name: string | null;
    avatarUrl: string | null;
}

export const authService = {
    async getCurrentUser(): Promise<User> {
        return apiClient.get<User>("/auth/me");
    },
};
