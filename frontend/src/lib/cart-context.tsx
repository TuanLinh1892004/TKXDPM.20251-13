"use client"

import React, {
    createContext,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react"
import {getCart, addToCart, removeCartItem, clearCartApi, updateCartItem} from "@/api/cart"
import type { CartResponse } from "@/types"


export interface CartItem {
    id: string
    name: string
    price: number
    quantity: number
    image: string
}

interface CartContextType {
    items: CartItem[]
    addItem: (item: CartItem) => Promise<void> | void
    removeItem: (id: string) => Promise<void> | void
    updateQuantity: (id: string, quantity: number) => void
    clearCart: () => Promise<void> | void
    total: number
    itemCount: number
    loading: boolean
    error: string | null
}
const USER_ID = "user-demo-001"

const CartContext = createContext<CartContextType | undefined>(undefined)

function mapCartResponseToItems(res: CartResponse | undefined | null): CartItem[] {
    if (!res || !Array.isArray(res.items)) return []
    return res.items.map((i) => ({
        id: i.id,
        vendorProductId: i.vendorProductId,
        name: i.vendorProductName,
        price: Number(i.price ?? 0),
        quantity: i.quantity ?? 0,
        image: i.vendorProductUrl ?? "",
    }))
}

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let active = true
        ;(async () => {
            try {
                setLoading(true)
                setError(null)
                const res = await getCart(USER_ID)
                if (!active) return
                setItems(mapCartResponseToItems(res.data as CartResponse))
            } catch (e: any) {
                if (!active) return
                console.error("getCart error", e)
                setError(e?.message || "Failed to load cart")
            } finally {
                if (active) setLoading(false)
            }
        })()

        return () => {
            active = false
        }
    }, [])

    const addItem = async (newItem: CartItem) => {
        try {
            setError(null)
            const res = await addToCart(USER_ID, {
                variantId: newItem.id,
                quantity: newItem.quantity,
            })
            const data = res.data as CartResponse
            setItems(mapCartResponseToItems(data))
        } catch (e: any) {
            console.error("addToCart error", e)
            setError(e?.message || "Failed to add item to cart")
            // fallback local (optional): nếu muốn vẫn tăng local để demo
            setItems((prevItems) => {
                const existing = prevItems.find((item) => item.id === newItem.id)
                if (existing) {
                    return prevItems.map((item) =>
                        item.id === newItem.id
                            ? { ...item, quantity: item.quantity + newItem.quantity }
                            : item,
                    )
                }
                return [...prevItems, newItem]
            })
        }
    }

    const removeItem = async (id: string) => {
        try {
            setError(null)
            // hiện tại FE chỉ biết vendorProductId (id),
            // nhưng BE removeItem cần cartItemId (UUID)
            // => tạm thời gọi BE xong vẫn lọc local theo vendorProductId.
            // Nếu BE trả lại CartResponse thì mình sync lại.
            const res = await removeCartItem(USER_ID, id as any) // TODO: sau này pass đúng cartItemId
            const data = res.data as any
            if (data && Array.isArray((data as CartResponse).items)) {
                setItems(mapCartResponseToItems(data as CartResponse))
            } else {
                // fallback local
                setItems((prev) => prev.filter((item) => item.id !== id))
            }
        } catch (e: any) {
            console.error("removeCartItem error", e)
            setError(e?.message || "Failed to remove item from cart")
            // fallback local
            setItems((prev) => prev.filter((item) => item.id !== id))
        }
    }

    const updateQuantity = async (id: string, quantity: number) => {
        if (quantity <= 0) {
            await removeItem(id)
            return
        }

        try {
            setError(null)
            const res = await updateCartItem(USER_ID, id, { quantity })
            const data = res.data as CartResponse

            setItems(mapCartResponseToItems(data))
        } catch (e: any) {
            console.error("updateCartItem error", e)
            setError(e?.message || "Failed to update cart item")

            setItems((prev) =>
                prev.map((item) =>
                    item.id === id ? { ...item, quantity } : item,
                ),
            )
        }
    }

    const clearCart = async () => {
        try {
            setError(null)
            await clearCartApi(USER_ID)
        } catch (e: any) {
            console.error("clearCart error", e)
            setError(e?.message || "Failed to clear cart")
        } finally {
            setItems([])
        }
    }

    const total = items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
    )

    const itemCount = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items],
    )

    return (
        <CartContext.Provider
            value={{
                items,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                total,
                itemCount,
                loading,
                error,
            }}
        >
            {children}
        </CartContext.Provider>
    )
}

export function useCart() {
    const context = useContext(CartContext)
    if (context === undefined) {
        throw new Error("useCart must be used within CartProvider")
    }
    return context
}