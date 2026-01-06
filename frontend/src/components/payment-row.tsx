"use client"

import { Button } from "@/components/ui/button"
import { Download, Eye } from "lucide-react"

interface PaymentRowProps {
  id: string
  date: string
  amount: number
  method: string
  status: string
  orderId: string
}

export function PaymentRow({ id, date, amount, method, status, orderId }: PaymentRowProps) {
  return (
    <tr className="border-b border-border hover:bg-muted transition-colors">
      <td className="px-6 py-4">
        <span className="font-semibold text-foreground">{id}</span>
      </td>
      <td className="px-6 py-4 text-muted-foreground">{new Date(date).toLocaleDateString()}</td>
      <td className="px-6 py-4">
        <span className="font-semibold text-foreground">{amount.toLocaleString()} VND</span>
      </td>
      <td className="px-6 py-4 text-muted-foreground">{method}</td>
      <td className="px-6 py-4">
        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">{status}</span>
      </td>
      <td className="px-6 py-4 text-muted-foreground">{orderId}</td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <Button variant="ghost" size="sm">
            <Eye size={16} />
          </Button>
          <Button variant="ghost" size="sm">
            <Download size={16} />
          </Button>
        </div>
      </td>
    </tr>
  )
}
