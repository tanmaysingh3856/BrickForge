// ============================================
// BrickForge – API Client
// ============================================

import { API_URL } from "@/services/api-url";

const API_BASE_URL = API_URL;

type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface ApiRequestOptions {
    method: RequestMethod;
    path: string;
    body?: unknown;
    headers?: Record<string, string>;
}

class ApiClient {
    private baseUrl: string;
    private token: string | null = null;

    constructor(baseUrl: string) {
        this.baseUrl = baseUrl;
    }

    setToken(token: string | null) {
        if (!token || token === "undefined" || token === "null") {
            this.token = null;
        } else {
            this.token = token;
        }
    }

    private async request<T>(options: ApiRequestOptions): Promise<T> {
        const { method, path, body, headers = {} } = options;

        const url = `${this.baseUrl}${path}`;

        const requestHeaders: Record<string, string> = {
            "Content-Type": "application/json",
            ...headers,
        };

        if (this.token && this.token !== "undefined" && this.token !== "null") {
            requestHeaders["Authorization"] = `Bearer ${this.token}`;
        }

        const response = await fetch(url, {
            method,
            headers: requestHeaders,
            body: body ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({ message: "Request failed" }));
            throw new Error(error.message ?? `HTTP ${response.status}`);
        }

        if (response.status === 204) {
            return null as T;
        }

        return response.json();
    }

    get<T>(path: string) {
        return this.request<T>({ method: "GET", path });
    }

    post<T>(path: string, body?: unknown) {
        return this.request<T>({ method: "POST", path, body });
    }

    put<T>(path: string, body?: unknown) {
        return this.request<T>({ method: "PUT", path, body });
    }

    patch<T>(path: string, body?: unknown) {
        return this.request<T>({ method: "PATCH", path, body });
    }

    delete<T>(path: string) {
        return this.request<T>({ method: "DELETE", path });
    }
}

export const apiClient = new ApiClient(API_BASE_URL);
export default apiClient;
