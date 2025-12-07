"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { OrderCard } from "@/components/order-card"
import { mockOrders } from "@/lib/mock-data"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function OrdersPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">Order History</h1>
          <Link href="/">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>

        {mockOrders.length === 0 ? (
          <div className="text-center py-12 bg-muted rounded-lg">
            <p className="text-muted-foreground mb-6">You haven't placed any orders yet.</p>
            <Link href="/">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground">Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {mockOrders.map((order) => (
              <OrderCard key={order.id} {...order} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
