// src/api/cart.ts
import type {BaseResponse, CartResponse, AddToCartRequest, UpdateCartItemRequest} from "@/types"
import {getFullUrl} from "@/api/config";

const BASE = "/api/order/cart"
const USER_ID_DEMO = "USR556909641413"

/** Lấy giỏ hàng hiện tại (GET /api/order/cart) */
export async function getCart(
    userId: string = USER_ID_DEMO,
): Promise<BaseResponse<CartResponse>> {
    const res = await fetch(getFullUrl(`${BASE}`), {
        method: "GET",
        headers: {
            "X-User-Id": userId,
        },
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Thêm sản phẩm vào giỏ (POST /api/order/cart/add) */
export async function addToCart(
    userId: string = USER_ID_DEMO,
    payload: AddToCartRequest,
): Promise<BaseResponse<CartResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/add`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-User-Id": userId,
        },
        body: JSON.stringify(payload),
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

export async function updateCartItem(
    userId: string = USER_ID_DEMO,
    cartItemId: string,
    payload: UpdateCartItemRequest,
): Promise<BaseResponse<CartResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/${cartItemId}`), {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "X-User-Id": userId,
        },
        body: JSON.stringify(payload),
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}


/** Xoá 1 item trong giỏ (DELETE /api/order/cart/{cartItemId}) */
export async function removeCartItem(
    userId: string = USER_ID_DEMO,
    cartItemId: string,
): Promise<BaseResponse<CartResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/${cartItemId}`), {
        method: "DELETE",
        headers: {
            "X-User-Id": userId,
        },
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Xoá hết giỏ (DELETE /api/order/cart/clear) */
export async function clearCartApi(
    userId: string = USER_ID_DEMO,
): Promise<BaseResponse<null>> {
    const res = await fetch(getFullUrl(`${BASE}/clear`), {
        method: "DELETE",
        headers: {
            "X-User-Id": userId,
        },
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}
