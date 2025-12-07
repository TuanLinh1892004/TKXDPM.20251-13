"use client"

import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CartItemComponent } from "@/components/cart-item"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"
import { ShoppingCart } from "lucide-react"

export default function CartPage() {
  const { items, total, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <ShoppingCart size={64} className="mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Start shopping to add items to your cart</p>
            <Link href="/">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-card rounded-lg p-6 border border-border">
            {items.map((item) => (
              <CartItemComponent key={item.id} {...item} />
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-card rounded-lg p-6 border border-border h-fit">
            <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-semibold text-foreground">${total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping:</span>
                <span className="font-semibold text-foreground">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax:</span>
                <span className="font-semibold text-foreground">${(total * 0.1).toFixed(2)}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-lg">
                <span className="font-bold text-foreground">Total:</span>
                <span className="font-bold text-primary text-xl">${(total * 1.1).toFixed(2)}</span>
              </div>
            </div>

            <Link href="/checkout" className="w-full block mb-3">
              <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                Proceed to Checkout
              </Button>
            </Link>

            <Button variant="outline" size="lg" className="w-full bg-transparent" onClick={clearCart}>
              Clear Cart
            </Button>

            <Link href="/" className="block mt-4">
              <Button variant="outline" size="lg" className="w-full bg-transparent">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
