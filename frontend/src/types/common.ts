export type ID = string
export type ISODateString = string

export type Pagination<T> = {
    content: T[]
    totalPages: number
    totalElements: number
    last: boolean
    first: boolean
    size: number
    number: number
    numberOfElements: number
    empty: boolean
}

export type BaseResponse<T = unknown> = {
    data: T
    success?: boolean
    code?: number
    message?: string
    [k: string]: unknown
}

export type ImageResponse = {
    imageId: string
    url: string
    isPrimary: boolean
}
