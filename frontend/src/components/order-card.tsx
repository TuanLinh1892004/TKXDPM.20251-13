"use client"

import Link from "next/link"
import { ArrowRight, Package } from "lucide-react"
import { Button } from "@/components/ui/button"

interface OrderCardProps {
  id: string
  date: string
  status: string
  total: number
  items: number
  trackingNumber: string
}

export function OrderCard({ id, date, status, total, items, trackingNumber }: OrderCardProps) {
  const statusColor =
    {
      Delivered: "text-green-600 bg-green-50",
      "In Transit": "text-blue-600 bg-blue-50",
      Processing: "text-yellow-600 bg-yellow-50",
      Cancelled: "text-red-600 bg-red-50",
    }[status] || "text-gray-600 bg-gray-50"

  return (
    <div className="bg-card rounded-lg border border-border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg text-foreground">{id}</h3>
          <p className="text-sm text-muted-foreground">{new Date(date).toLocaleDateString()}</p>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColor}`}>{status}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4 py-4 border-y border-border">
        <div>
          <p className="text-xs text-muted-foreground mb-1">Items</p>
          <p className="font-semibold text-foreground">{items} item(s)</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground mb-1">Total</p>
          <p className="font-semibold text-primary text-lg">{total.toLocaleString()} VND</p>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <Package size={16} className="text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Track: {trackingNumber}</span>
      </div>

      <Link href={`/orders/${id}`}>
        <Button variant="outline" size="sm" className="w-full bg-transparent">
          View Details
          <ArrowRight size={16} className="ml-2" />
        </Button>
      </Link>
    </div>
  )
}
