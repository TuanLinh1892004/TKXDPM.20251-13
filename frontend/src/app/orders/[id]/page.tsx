"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { mockOrders } from "@/lib/mock-data"
import Link from "next/link"
import { ArrowLeft, Package, MapPin, CreditCard } from "lucide-react"

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  const order = mockOrders.find((o) => o.id === params.id)

  if (!order) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-muted-foreground">Order not found</p>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/orders" className="inline-flex items-center gap-2 text-primary mb-8 hover:underline">
          <ArrowLeft size={20} />
          Back to Orders
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold text-foreground">{order.id}</h1>
                <div
                  className={`px-4 py-2 rounded-lg text-sm font-bold ${order.status === "Delivered" ? "bg-green-50 text-green-700" : "bg-blue-50 text-blue-700"}`}
                >
                  {order.status}
                </div>
              </div>
              <p className="text-muted-foreground">
                Order placed on{" "}
                {new Date(order.date).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* Order Timeline */}
            <div className="bg-card rounded-lg p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-6">Order Timeline</h2>
              <div className="space-y-4">
                {[
                  { status: "Order Confirmed", date: order.date, completed: true },
                  {
                    status: "Processing",
                    date: new Date(new Date(order.date).getTime() + 86400000).toISOString().split("T")[0],
                    completed: true,
                  },
                  {
                    status: "Shipped",
                    date: new Date(new Date(order.date).getTime() + 172800000).toISOString().split("T")[0],
                    completed: order.status === "In Transit" || order.status === "Delivered",
                  },
                  {
                    status: "Delivered",
                    date: new Date(new Date(order.date).getTime() + 604800000).toISOString().split("T")[0],
                    completed: order.status === "Delivered",
                  },
                ].map((item, index) => (
                  <div key={index} className="flex gap-4">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${item.completed ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"}`}
                    >
                      <Package size={20} />
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{item.status}</p>
                      <p className="text-sm text-muted-foreground">{new Date(item.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-card rounded-lg p-6 border border-border">
              <h2 className="text-lg font-bold text-foreground mb-4">Shipping Information</h2>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary mt-1 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-foreground">Tracking Number</p>
                  <p className="text-muted-foreground">{order.trackingNumber}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="space-y-6">
            <div className="bg-primary text-primary-foreground rounded-lg p-6">
              <h2 className="text-lg font-bold mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4 pb-4 border-b border-primary-foreground/20">
                <div className="flex justify-between">
                  <span>Subtotal ({order.items} items)</span>
                  <span className="font-semibold">${order.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="font-semibold">Free</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span className="font-semibold">${(order.total * 0.1).toFixed(2)}</span>
                </div>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${(order.total * 1.1).toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <div className="bg-card rounded-lg p-6 border border-border">
              <div className="flex items-start gap-3">
                <CreditCard className="w-5 h-5 text-primary mt-1" />
                <div>
                  <p className="font-semibold text-foreground">Payment Method</p>
                  <p className="text-muted-foreground">Credit Card ending in 4242</p>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">Print Receipt</Button>
              <Button variant="outline" className="w-full bg-transparent">
                Contact Support
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
