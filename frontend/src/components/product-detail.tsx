"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Star, Heart, Share2, Truck, Shield, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useCart } from "@/lib/cart-context"

interface ProductDetailProps {
  id: string
  name: string
  price: number
  originalPrice: number
  rating: number
  reviews: number
  image: string
  description: string
  inStock: boolean
  sold: number
}

export function ProductDetail(props: ProductDetailProps) {
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const { addItem } = useCart()
  const router = useRouter()
  const discount = Math.round(((props.originalPrice - props.price) / props.originalPrice) * 100)

  const handleAddToCart = () => {
    addItem({
      id: props.id,
      name: props.name,
      price: props.price,
      quantity: quantity,
      image: props.image,
    })
    alert(`Added ${quantity} item(s) to cart!`)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      {/* Image Section */}
      <div className="flex flex-col gap-4">
        <div className="bg-muted rounded-lg overflow-hidden flex items-center justify-center h-96 md:h-full">
          <img src={props.image || "/placeholder.svg"} alt={props.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex gap-2">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="w-16 h-16 bg-muted rounded-lg cursor-pointer border-2 border-transparent hover:border-primary"
            >
              <img
                src={props.image || "/placeholder.svg"}
                alt={`view ${i + 1}`}
                className="w-full h-full object-cover rounded"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Details Section */}
      <div className="flex flex-col gap-6">
        {/* Title & Rating */}
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-3">{props.name}</h1>
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={
                      i < Math.floor(props.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                    }
                  />
                ))}
              </div>
              <span className="text-sm text-muted-foreground">({props.reviews} reviews)</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{props.sold.toLocaleString()} sold</p>
        </div>

        {/* Price */}
        <div className="bg-muted p-4 rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl font-bold text-primary">${props.price.toFixed(2)}</span>
            <span className="text-lg text-muted-foreground line-through">${props.originalPrice.toFixed(2)}</span>
            <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded text-sm font-bold">
              -{discount}%
            </span>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold text-foreground mb-2">Description</h3>
          <p className="text-muted-foreground leading-relaxed">{props.description}</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center gap-2 p-3 bg-muted rounded-lg">
            <Truck className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-center">Free Shipping</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-3 bg-muted rounded-lg">
            <Shield className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-center">Secure Payment</span>
          </div>
          <div className="flex flex-col items-center gap-2 p-3 bg-muted rounded-lg">
            <RotateCcw className="w-5 h-5 text-primary" />
            <span className="text-xs font-semibold text-center">Easy Returns</span>
          </div>
        </div>

        {/* Quantity Selector */}
        <div>
          <h3 className="font-semibold text-foreground mb-3">Quantity</h3>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setQuantity(Math.max(1, quantity - 1))}>
              -
            </Button>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
              className="w-16 px-3 py-2 border border-border rounded text-center"
            />
            <Button variant="outline" size="sm" onClick={() => setQuantity(quantity + 1)}>
              +
            </Button>
            <span className="text-sm text-muted-foreground ml-4">{props.inStock ? "In Stock" : "Out of Stock"}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            size="lg"
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={handleAddToCart}
            disabled={!props.inStock}
          >
            Add to Cart
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => setIsWishlisted(!isWishlisted)}
            className={isWishlisted ? "bg-destructive/10 border-destructive" : ""}
          >
            <Heart size={20} className={isWishlisted ? "fill-destructive text-destructive" : ""} />
          </Button>
          <Button variant="outline" size="lg">
            <Share2 size={20} />
          </Button>
        </div>
      </div>
    </div>
  )
}
