import type {ID, ISODateString, ImageResponse} from "./common"

export type VendorProductResponse = {
    vendorProductId: ID
    vendorId: ID
    brand: string
    name: string
    description: string
    price: string | number
    stockQuantity: number | null
    status: number
    url: string
    createdAt: ISODateString
    updatedAt: ISODateString
}

export type VendorProductCreateRequest = {
    vendorId: ID
    catalogId: ID
    name: string
    price: string | number
    stockQuantity: number | null
    status: number
}

export type VendorProductSearchRequest = {
    vendorProductId?: string | null
    vendorId?: string | null
    catalogId?: string | null
    categoryId?: string | null

    keyword?: string | null
    name?: string
    description?: string
    brand?: string

    priceFrom?: string | number
    priceTo?: string | number

    status?: number | null

    page?: number
    limit?: number
}

export type VendorProductUpdateRequest = {
    price?: string | number
    stockQuantity?: number | null
    status?: number
    catalogId?: ID
}