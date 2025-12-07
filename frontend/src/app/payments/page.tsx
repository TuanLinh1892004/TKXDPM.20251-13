"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { PaymentRow } from "@/components/payment-row"
import { mockPayments } from "@/lib/mock-data"
import { Button } from "@/components/ui/button"
import { useState } from "react"
import { CreditCard, Filter } from "lucide-react"
import Link from "next/link"

export default function PaymentsPage() {
  const [statusFilter, setStatusFilter] = useState<"All" | "Completed" | "Pending">("All")
  const [methodFilter, setMethodFilter] = useState<string>("All")

  const filteredPayments = mockPayments.filter((payment) => {
    if (statusFilter !== "All" && payment.status !== statusFilter) return false
    if (methodFilter !== "All" && payment.method !== methodFilter) return false
    return true
  })

  const totalAmount = filteredPayments.reduce((sum, p) => sum + p.amount, 0)
  const completedCount = filteredPayments.filter((p) => p.status === "Completed").length

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-foreground">Payment History</h1>
          <Link href="/">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Payments</p>
                <p className="text-2xl font-bold text-foreground">${totalAmount.toFixed(2)}</p>
              </div>
              <CreditCard className="w-12 h-12 text-primary opacity-10" />
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Completed Transactions</p>
                <p className="text-2xl font-bold text-foreground">{completedCount}</p>
              </div>
              <CreditCard className="w-12 h-12 text-green-600 opacity-10" />
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Payment Methods</p>
                <p className="text-2xl font-bold text-foreground">{new Set(mockPayments.map((p) => p.method)).size}</p>
              </div>
              <CreditCard className="w-12 h-12 text-primary opacity-10" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-lg p-4 border border-border mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-primary" />
            <h2 className="font-semibold text-foreground">Filters</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "All" | "Completed" | "Pending")}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="Pending">Pending</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Payment Method</label>
              <select
                value={methodFilter}
                onChange={(e) => setMethodFilter(e.target.value)}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="All">All Methods</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="PayPal">PayPal</option>
              </select>
            </div>
          </div>
        </div>

        {/* Payments Table */}
        {filteredPayments.length === 0 ? (
          <div className="text-center py-12 bg-muted rounded-lg">
            <CreditCard size={48} className="mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground mb-6">No payments found with the selected filters.</p>
            <Button
              variant="outline"
              onClick={() => {
                setStatusFilter("All")
                setMethodFilter("All")
              }}
            >
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="bg-muted border-b border-border">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Transaction ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Amount</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Method</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Order ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <PaymentRow key={payment.id} {...payment} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
