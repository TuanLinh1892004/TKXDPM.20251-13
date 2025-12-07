"use client"

import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"

interface CartItemProps {
  id: string
  name: string
  price: number
  quantity: number
  image: string
}

export function CartItemComponent(props: CartItemProps) {
  const { updateQuantity, removeItem } = useCart()

  return (
    <div className="flex gap-4 py-4 border-b border-border">
      {/* Image */}
      <div className="w-24 h-24 bg-muted rounded-lg overflow-hidden flex-shrink-0">
        <img src={props.image || "/placeholder.svg"} alt={props.name} className="w-full h-full object-cover" />
      </div>

      {/* Details */}
      <div className="flex-1">
        <h3 className="font-semibold text-foreground">{props.name}</h3>
        <p className="text-primary font-bold mt-1">${props.price.toFixed(2)}</p>

        {/* Quantity Selector */}
        <div className="flex items-center gap-2 mt-3">
          <Button variant="outline" size="sm" onClick={() => updateQuantity(props.id, Math.max(1, props.quantity - 1))}>
            -
          </Button>
          <span className="px-3 py-1 bg-muted rounded text-sm font-semibold">{props.quantity}</span>
          <Button variant="outline" size="sm" onClick={() => updateQuantity(props.id, props.quantity + 1)}>
            +
          </Button>
        </div>
      </div>

      {/* Price & Delete */}
      <div className="text-right">
        <p className="text-lg font-bold text-foreground">${(props.price * props.quantity).toFixed(2)}</p>
        <Button variant="ghost" size="sm" onClick={() => removeItem(props.id)} className="text-destructive mt-2">
          <Trash2 size={18} />
        </Button>
      </div>
    </div>
  )
}
