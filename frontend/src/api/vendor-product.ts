import { getFullUrl } from "./config"
import type {
    BaseResponse,
    Pagination,
    VendorProductResponse,
    VendorProductCreateRequest,
    VendorProductSearchRequest,
    VendorProductUpdateRequest,
    ImageResponse,
} from "@/types"

const BASE = "/api/product/vendor-products"

/** Search vendor products (POST /search) */
export async function searchVendorProducts(
    req: VendorProductSearchRequest,
): Promise<BaseResponse<Pagination<VendorProductResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/search`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Create vendor product (POST /api/product/vendor-products) */
export async function createVendorProduct(
    payload: VendorProductCreateRequest,
): Promise<BaseResponse<VendorProductResponse>> {
    const res = await fetch(getFullUrl(BASE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Update vendor product (PUT /{vendorProductId}) */
export async function updateVendorProduct(
    vendorProductId: string,
    payload: VendorProductUpdateRequest,
): Promise<BaseResponse<VendorProductResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/${vendorProductId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Delete vendor product (DELETE /{vendorProductId}) */
export async function deleteVendorProduct(
    vendorProductId: string,
): Promise<BaseResponse<unknown>> {
    const res = await fetch(getFullUrl(`${BASE}/${vendorProductId}`), {
        method: "DELETE",
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Upload vendor product image (POST /{vendorProductId}/images) */
export async function uploadVendorProductImage(
    vendorProductId: string,
    file: File | Blob,
    isPrimary = false,
): Promise<BaseResponse<ImageResponse>> {
    const form = new FormData()
    form.append("file", file)
    form.append("isPrimary", String(isPrimary))

    const res = await fetch(getFullUrl(`${BASE}/${vendorProductId}/images`), {
        method: "POST",
        body: form, // KHÔNG set Content-Type, để browser tự set boundary
    })

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Get vendor product images (GET /{vendorProductId}/images) */
export async function getVendorProductImages(
    vendorProductId: string,
): Promise<BaseResponse<ImageResponse[]>> {
    const res = await fetch(getFullUrl(`${BASE}/${vendorProductId}/images`))

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}

/** Delete vendor product image (DELETE /{vendorProductId}/images/{imageId}) */
export async function deleteVendorProductImage(
    vendorProductId: string,
    imageId: string,
): Promise<BaseResponse<unknown>> {
    const res = await fetch(
        getFullUrl(`${BASE}/${vendorProductId}/images/${imageId}`),
        { method: "DELETE" },
    )

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`)
    }

    return res.json()
}
