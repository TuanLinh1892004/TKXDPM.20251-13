import type { ISODateString, ID, ImageResponse } from "./common"

export type CategoryCreateRequest = {
    parentId?: ID | null
    name: string
    slug?: string | null
    description?: string | null
}

// Java: CategorySearchRequest { categoryId, name, slug, page=0, limit=10 }
export type CategorySearchRequest = {
    categoryId?: String | null
    name?: string | null
    slug?: string | null
    page?: number // BE default 0
    limit?: number // BE default 10
}

// Java: CategoryUpdateRequest { name, slug, description, parentId }
export type CategoryUpdateRequest = {
    name?: string | null
    slug?: string | null
    description?: string | null
    parentId?: ID | null
}

export type CategoryResponse = {
    categoryId: ID
    parentId: ID | null
    name: string
    slug: string
    description: string
    url: string
}

