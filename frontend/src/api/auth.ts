import { getFullUrl } from "@/api/config";
import {
    BaseResponse,
    LoginRequest,
    LoginResponse
} from "@/types";

const BASE = "/api/v1/auth";

export async function login(body: LoginRequest): Promise<BaseResponse<LoginResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/login`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) throw new Error(await res.text());
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}