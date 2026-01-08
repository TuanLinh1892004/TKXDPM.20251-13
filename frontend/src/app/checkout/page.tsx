"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { CheckoutForm } from "@/components/checkout-form"
import { useCart } from "@/lib/cart-context"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function CheckoutPage() {
  // const router = useRouter()
  // const { items, total, clearCart } = useCart()
  // const [orderPlaced, setOrderPlaced] = useState(false)
  // const [orderId, setOrderId] = useState("")

  // const handleCheckoutSubmit = (formData: any) => {
  //   // Simulate order processing
  //   const newOrderId = `ORD-${Date.now()}`
  //   setOrderId(newOrderId)
  //   setOrderPlaced(true)
  //   clearCart()

  //   // Redirect to order confirmation after 2 seconds
  //   setTimeout(() => {
  //     router.push(`/orders/${newOrderId}`)
  //   }, 2000)
  // }

  // if (orderPlaced) {
  //   return (
  //     <div className="flex flex-col min-h-screen">
  //       <Header />

  //       <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
  //         <div className="text-center">
  //           <CheckCircle2 size={80} className="mx-auto mb-6 text-primary" />
  //           <h1 className="text-3xl font-bold text-foreground mb-2">Order Placed Successfully!</h1>
  //           <p className="text-muted-foreground mb-6">
  //             Your order <span className="font-bold text-foreground">{orderId}</span> has been confirmed.
  //           </p>
  //           <p className="text-muted-foreground mb-8">You will be redirected to your order details shortly...</p>
  //           <Link href="/orders">
  //             <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
  //               View My Orders
  //             </Button>
  //           </Link>
  //         </div>
  //       </main>

  //       <Footer />
  //     </div>
  //   )
  // }

  // return (
  //   <div className="flex flex-col min-h-screen">
  //     <Header />

  //     <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
  //       <h1 className="text-3xl font-bold text-foreground mb-8">Checkout</h1>

  //       {items.length === 0 ? (
  //         <div className="text-center py-12">
  //           <p className="text-muted-foreground mb-6">Your cart is empty. Please add items before checkout.</p>
  //           <Link href="/">
  //             <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Continue Shopping</Button>
  //           </Link>
  //         </div>
  //       ) : (
  //         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
  //           {/* Checkout Form */}
  //           <div className="lg:col-span-2 bg-card rounded-lg p-6 border border-border">
  //             <CheckoutForm onSubmit={handleCheckoutSubmit} />
  //           </div>

  //           {/* Order Summary */}
  //           <div className="bg-card rounded-lg p-6 border border-border h-fit">
  //             <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>

  //             <div className="space-y-3 mb-6">
  //               {items.map((item) => (
  //                 <div key={item.id} className="flex justify-between text-sm">
  //                   <span className="text-muted-foreground">
  //                     {item.name} x {item.quantity}
  //                   </span>
  //                   <span className="font-semibold text-foreground">${(item.price * item.quantity).toFixed(2)}</span>
  //                 </div>
  //               ))}
  //             </div>

  //             <div className="border-t border-border pt-4 space-y-2">
  //               <div className="flex justify-between text-sm">
  //                 <span className="text-muted-foreground">Subtotal:</span>
  //                 <span className="font-semibold text-foreground">${total.toFixed(2)}</span>
  //               </div>
  //               <div className="flex justify-between text-sm">
  //                 <span className="text-muted-foreground">Shipping:</span>
  //                 <span className="font-semibold text-foreground">Free</span>
  //               </div>
  //               <div className="flex justify-between text-sm">
  //                 <span className="text-muted-foreground">Tax (10%):</span>
  //                 <span className="font-semibold text-foreground">${(total * 0.1).toFixed(2)}</span>
  //               </div>
  //               <div className="border-t border-border pt-2 mt-2 flex justify-between text-lg">
  //                 <span className="font-bold text-foreground">Total:</span>
  //                 <span className="font-bold text-primary text-xl">${(total * 1.1).toFixed(2)}</span>
  //               </div>
  //             </div>
  //           </div>
  //         </div>
  //       )}
  //     </main>

  //     <Footer />
  //   </div>
  // )
}
