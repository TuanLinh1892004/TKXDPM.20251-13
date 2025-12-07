// src/api/category.ts
import { getFullUrl } from "./config"
import type {
    BaseResponse,
    CategoryResponse,
    CategoryCreateRequest,
    ImageResponse,
    CategorySearchRequest,
    CategoryUpdateRequest,
    Pagination,
} from "@/types"

const BASE = "/api/product/category"

/** Search categories (POST /search) */
export async function searchCategory(
    req: CategorySearchRequest,
): Promise<BaseResponse<Pagination<CategoryResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/search`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    
    return res.json()
}

/** Create category (POST /create) */
export async function createCategory(
    payload: CategoryCreateRequest,
): Promise<BaseResponse<CategoryResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}

/** Update category (PUT /{categoryId}) */
export async function updateCategory(
    categoryId: string,
    payload: CategoryUpdateRequest,
): Promise<BaseResponse<CategoryResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/${categoryId}`), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}

/** Delete category (PUT /delete/{categoryId}) */
export async function deleteCategory(
    categoryId: string,
): Promise<BaseResponse<unknown>> {
    const res = await fetch(getFullUrl(`${BASE}/delete/${categoryId}`), {
        method: "PUT",
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}

/** Upload image (POST /{categoryId}/images) — multipart/form-data */
export async function uploadCategoryImage(
    categoryId: string,
    file: File | Blob,
    isPrimary = false,
): Promise<BaseResponse<ImageResponse>> {
    const form = new FormData()
    form.append("file", file)
    form.append("isPrimary", String(isPrimary))

    const res = await fetch(getFullUrl(`${BASE}/${categoryId}/images`), {
        method: "POST",
        body: form, // KHÔNG set Content-Type thủ công
    })
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}

/** Get images (GET /{categoryId}/images) */
export async function getCategoryImages(
    categoryId: string,
): Promise<BaseResponse<ImageResponse[]>> {
    const res = await fetch(getFullUrl(`${BASE}/${categoryId}/images`))
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}

/** Delete image (DELETE /{categoryId}/images/{imageId}) */
export async function deleteCategoryImage(
    categoryId: string,
    imageId: string,
): Promise<BaseResponse<unknown>> {
    const res = await fetch(
        getFullUrl(`${BASE}/${categoryId}/images/${imageId}`),
        { method: "DELETE" },
    )
    if (!res.ok) throw new Error(`API error: ${res.status}`)
    return res.json()
}
