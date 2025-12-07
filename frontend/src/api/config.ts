export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL || "http://192.168.32.60:8080"

export const apiConfig = {
    baseURL: API_BASE_URL,
} as const

export function getFullUrl(
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
): string {
    // nối endpoint vào base một cách an toàn
    const url = new URL(endpoint, apiConfig.baseURL)
    if (params) {
        for (const [k, v] of Object.entries(params)) {
            if (v !== undefined && v !== "") url.searchParams.append(k, String(v))
        }
    }
    return url.toString()
}