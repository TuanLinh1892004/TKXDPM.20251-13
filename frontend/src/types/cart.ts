export type CartItemResponse = {
    id: string              // UUID
    vendorProductId: string
    vendorProductName: string
    vendorProductUrl: string | null
    variantId: string | null
    vendorId: string | null
    quantity: number
    price: number           // BigDecimal -> number
}

export type CartResponse = {
    userId: string
    items: CartItemResponse[]
    totalPrice: number      // BigDecimal -> number
}

export type AddToCartRequest = {
    variantId: string
    quantity: number
}

export type UpdateCartItemRequest = {
    quantity: number
}
