"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Trash2, Plus, Minus } from "lucide-react"
import Link from "next/link"
import { cart, CartItem } from "@/types/cart"
import { useMounted } from "@/hooks/use-mounted"
import { useEffect, useState } from "react"

type CartSidebarProps = {
    cartItems: CartItem[]
    setCartItems: (items: CartItem[]) => void
}

export function CartSidebar({ cartItems, setCartItems }: CartSidebarProps) {
    const mounted = useMounted();

    const total = () => {
        let sum = 0;
        for (let i = 0; i < cartItems.length; i++) sum += cartItems[i].quantity * cartItems[i].currentPrice;
        return sum;
    }

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="relative bg-primary hover:bg-primary/69 text-primary-foreground border-primary"
                >
                    <ShoppingCart size={20} />
                    {mounted && cartItems.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-destructive text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                            {cartItems.length}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-96">
                <SheetHeader>
                    <SheetTitle>Shopping Cart</SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto py-4 px-4">
                    {cartItems.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <p className="text-muted-foreground text-center">Your cart is empty</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex-1 overflow-y-auto mt-6 space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item._id} className="flex gap-4 border-b pb-4">
                                        <img
                                            src={item.imageUrl || "/placeholder.svg"}
                                            alt={item.title}
                                            className="w-20 h-20 object-cover rounded"
                                        />
                                        <div className="flex-1">
                                            <Link href={`/product/${item.category}/${item._id}`}>
                                                <h3 className="font-semibold text-sm hover:text-primary cursor-pointer">{item.title}</h3>
                                            </Link>
                                            <p className="text-primary font-bold mt-1">{item.currentPrice.toLocaleString()} VND</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-6 w-6 p-0 bg-transparent"
                                                    onClick={() => { cart.update({ _id: item._id, quantity: Math.max(1, item.quantity - 1), title: item.title, imageUrl: item.imageUrl, currentPrice: item.currentPrice, category: item.category }); setCartItems(cart.items) }}
                                                >
                                                    <Minus size={14} />
                                                </Button>
                                                <span
                                                    className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-6 w-6 p-0 bg-transparent"
                                                    onClick={() => { cart.update({ _id: item._id, quantity: item.quantity + 1, title: item.title, imageUrl: item.imageUrl, currentPrice: item.currentPrice, category: item.category }); setCartItems(cart.items) }}
                                                >
                                                    <Plus size={14} />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-6 w-6 p-0 ml-auto text-destructive hover:bg-destructive/11"
                                                    onClick={() => { cart.remove(item._id); setCartItems(cart.items) }}
                                                >
                                                    <Trash2 size={14} />
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
                {/* Cart Summary */}
                <div className="border-t pt-4 space-y-3 mt-4 px-4 pb-4">
                    <div className="flex justify-between font-semibold text-lg">
                        <span>Total:</span>
                        <span className="text-primary">{total().toLocaleString()} VND</span>
                    </div>
                    <Link href="/cart" className="w-full block">
                        <Button className="w-full bg-primary hover:bg-primary/69 text-primary-foreground">
                            Go to Cart
                        </Button>
                    </Link>
                </div>
            </SheetContent>
        </Sheet>
    )
}
