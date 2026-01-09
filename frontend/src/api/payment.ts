import { getFullUrl } from "@/api/config";
import {
    BaseResponse,
    PaymentResponse
} from '@/types';

const BASE = "/api/v1/payment";

export async function getPayment(id: string): Promise<BaseResponse<PaymentResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/payment/${id}`), {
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