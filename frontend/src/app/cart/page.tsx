"use client"

import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ShoppingCart, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { cart, CartItem, clearAccessToken, getAccessToken, UserResponse } from "@/types"
import { useMounted } from "@/hooks/use-mounted"
import { getUserByAccessToken } from "@/api/user"

export default function CartPage() {
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const mounted = useMounted()

  const updateQuantity = (item: CartItem, newQuantity: number) => {
    cart.update({ ...item, quantity: newQuantity })
    setCartItems(cart.items);
  }

  const removeItem = (item: CartItem) => {
    cart.remove(item._id);
    setCartItems(cart.items);
  }

  const clearCart = () => {
    cart.clear();
    setCartItems([]);
  }

  useEffect(() => {
    (async () => {
      try {
        const accessToken = getAccessToken();
        if (accessToken && accessToken !== "") {
          try {
            const userResponse = await getUserByAccessToken(accessToken);
            setUser(userResponse.data);
          } catch {
            clearAccessToken();
          }
        }
      } catch (error) {
      }
    })();
  }, [])

  if (!mounted) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header
          user={user}
          onSetUser={setUser}
          cartItems={cartItems}
        />
        <main className="flex-1" />
        <Footer />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header
          user={user}
          onSetUser={setUser}
          cartItems={cartItems}
        />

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
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-bold text-foreground mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-card rounded-lg p-6 border border-border">
            {cartItems.map((item) => (
              <div key={item._id} className="flex gap-4 py-4 border-b border-border">
                {/* Image */}
                <div className="w-24 h-24 bg-muted rounded-lg overflow-hidden shrink-0">
                  <img src={item.imageUrl || "/placeholder.svg"} alt={item.title} className="w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="text-primary font-bold mt-1">{item.currentPrice.toLocaleString()} VND</p>

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-2 mt-3">
                    <Button variant="outline" size="sm" onClick={() => updateQuantity(item, Math.max(1, item.quantity - 1))}>
                      -
                    </Button>
                    <span className="px-3 py-1 bg-muted rounded text-sm font-semibold">{item.quantity}</span>
                    <Button variant="outline" size="sm" onClick={() => updateQuantity(item, item.quantity + 1)}>
                      +
                    </Button>
                  </div>
                </div>

                {/* Price & Delete */}
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">{(item.currentPrice * item.quantity).toLocaleString()} VND</p>
                  <Button variant="ghost" size="sm" onClick={() => removeItem(item)} className="text-destructive mt-2">
                    <Trash2 size={18} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-card rounded-lg p-6 border border-border h-fit">
            <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal:</span>
                <span className="font-semibold text-foreground">${100}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Shipping:</span>
                <span className="font-semibold text-foreground">Free</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax:</span>
                <span className="font-semibold text-foreground">${100}</span>
              </div>
              <div className="border-t border-border pt-3 flex justify-between text-lg">
                <span className="font-bold text-foreground">Total:</span>
                <span className="font-bold text-primary text-xl">${100}</span>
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
