"use client"

import {useCart} from "@/lib/cart-context"
import {Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger} from "@/components/ui/sheet"
import {Button} from "@/components/ui/button"
import {ShoppingCart, Trash2, Plus, Minus} from "lucide-react"
import Link from "next/link"

export function CartSidebar() {
    const {items, removeItem, updateQuantity, total, itemCount} = useCart()

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="relative bg-primary hover:bg-primary/90 text-primary-foreground border-primary"
                >
                    <ShoppingCart size={20}/>
                    {itemCount > 0 && (
                        <span
                            className="absolute -top-2 -right-2 bg-destructive text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {itemCount}
            </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-96">
                <SheetHeader>
                    <SheetTitle>Shopping Cart</SheetTitle>
                </SheetHeader>

                <div className="flex flex-col h-full">
                    {items.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                            <p className="text-muted-foreground text-center">Your cart is empty</p>
                        </div>
                    ) : (
                        <>
                            <div className="flex-1 overflow-y-auto mt-6 space-y-4">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4 border-b pb-4">
                                        <img
                                            src={item.image || "/placeholder.svg"}
                                            alt={item.name}
                                            className="w-20 h-20 object-cover rounded"
                                        />
                                        <div className="flex-1">
                                            <Link href={`/products/${item.id}`}>
                                                <h3 className="font-semibold text-sm hover:text-primary cursor-pointer">{item.name}</h3>
                                            </Link>
                                            <p className="text-primary font-bold mt-1">${item.price.toFixed(2)}</p>
                                            <div className="flex items-center gap-2 mt-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-6 w-6 p-0 bg-transparent"
                                                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                >
                                                    <Minus size={14}/>
                                                </Button>
                                                <span
                                                    className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    className="h-6 w-6 p-0 bg-transparent"
                                                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                >
                                                    <Plus size={14}/>
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    className="h-6 w-6 p-0 ml-auto text-destructive hover:bg-destructive/10"
                                                    onClick={() => removeItem(item.id)}
                                                >
                                                    <Trash2 size={14}/>
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Cart Summary */}
                            <div className="border-t pt-4 space-y-3 mt-4">
                                <div className="flex justify-between font-semibold text-lg">
                                    <span>Total:</span>
                                    <span className="text-primary">${total.toFixed(2)}</span>
                                </div>
                                <Link href="/checkout" className="w-full block">
                                    <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                                        Checkout
                                    </Button>
                                </Link>
                            </div>
                        </>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
