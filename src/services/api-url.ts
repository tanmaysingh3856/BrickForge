function requiredApiUrl(): string {
    const url = process.env.NEXT_PUBLIC_API_URL;
    if (!url) {
        throw new Error("Missing required environment variable: NEXT_PUBLIC_API_URL");
    }
    return url;
}

export const API_URL = requiredApiUrl();
