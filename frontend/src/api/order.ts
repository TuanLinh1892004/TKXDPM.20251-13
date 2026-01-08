import { getFullUrl } from "@/api/config";
import {
    BaseResponse,
    CalculateFeeRequest,
    CheckQuantityRequest,
    CreateOrderRequest,
    OrderFee,
    OrderResponse,
    Pagination
} from '@/types';

const BASE = "/api/v1/order";

export async function calculateFee(body: CalculateFeeRequest): Promise<BaseResponse<OrderFee>> {
    const res = await fetch(getFullUrl(`${BASE}/fee`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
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

export async function checkQuantity(body: CheckQuantityRequest): Promise<BaseResponse<boolean>> {
    const res = await fetch(getFullUrl(`${BASE}/check-quantity`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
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

export async function createOrder(body: CreateOrderRequest): Promise<BaseResponse<OrderResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-order`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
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

export async function payOrder(id: string): Promise<BaseResponse<OrderResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/pay-order/${id}`), {
        method: "POST",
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

export async function getOrders(skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<OrderResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/orders?skip=${skip}&limit=${limit}`), {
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

export async function getOrdersByProductManager(email: string, skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<BaseResponse<OrderResponse>>>> {
    const res = await fetch(getFullUrl(`${BASE}/product-manager/${email}?skip=${skip}&limit=${limit}`), {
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

export async function getOrder(id: string): Promise<BaseResponse<OrderResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/order/${id}`), {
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

export async function getOrdersByCustomer(email: string, skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<OrderResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/customer/${email}?skip=${skip}&limit=${limit}`), {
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

export async function rejectOrder(id: string, accessToken: string): Promise<BaseResponse<OrderResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product-manager/reject/${id}`), {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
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

export async function deliverOrder(id: string, accessToken: string): Promise<BaseResponse<OrderResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product-manager/deliver/${id}`), {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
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

export async function deleteOrder(id: string, accessToken: string): Promise<BaseResponse<string>> {
    const res = await fetch(getFullUrl(`${BASE}/product-manager/delete/${id}`), {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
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