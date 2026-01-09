import { getFullUrl } from "@/api/config";
import type { 
    BaseResponse,
    Pagination,
    UserResponse, 
    CreateUserRequest,
    UpdateUserRequest, 
    ChangePasswordRequest, 
    SetBlockRequest, 
    SetRoleRequest 
} from '@/types';

const BASE = "/api/v1/user";

export async function getUserByEmail(email: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/email/${email}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getUserByAccessToken(accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/access-token`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
            Authorization: `Bearer ${accessToken}`,
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function createUser(body: CreateUserRequest, accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-user`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getUsers(skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<UserResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/users?skip=${skip}&limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: (skip === 0),
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function updateUser(body: UpdateUserRequest, accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/update-user`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function deleteUser(body: UpdateUserRequest, accessToken: string): Promise<BaseResponse<string>> {
    const res = await fetch(getFullUrl(`${BASE}/delete-user`), {
        method: "Delete",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.text(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function changePassword(body: ChangePasswordRequest, accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/change-password`), {
        method: "Post",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function setBlock(body: SetBlockRequest, accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/set-block`), {
        method: "Post",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function setRole(body: SetRoleRequest, accessToken: string): Promise<BaseResponse<UserResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/set-role`), {
        method: "Post",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function requestResetPassword(email: string): Promise<BaseResponse<string>> {
    const res = await fetch(getFullUrl(`${BASE}/request-reset-password/${email}`), {
        method: "Post",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.text(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}