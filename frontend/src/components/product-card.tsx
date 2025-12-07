"use client"

import type React from "react"

import Link from "next/link"
import {Star, ShoppingCart} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useState} from "react"
import {useCart} from "@/lib/cart-context"

interface ProductCardProps {
    id: string
    name: string
    price: number
    brand: string
    originalPrice: number
    rating: number
    reviews: number
    image: string
    sold: number
}

export function ProductCard({id, name, price, brand, originalPrice, rating, reviews, image, sold}: ProductCardProps) {
    const [isHovered, setIsHovered] = useState(false)
    const {addItem} = useCart()
    const discount = Math.round(((originalPrice - price) / originalPrice) * 100)

    const handleAddToCart = (e: React.MouseEvent) => {
        e.preventDefault()
        addItem({
            id,
            name,
            price,
            quantity: 1,
            image,
        })
    }

    return (
        <Link href={`/products/${id}`}>
            <div
                className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Image Container */}
                <div className="relative bg-muted h-48 overflow-hidden group">
                    <img
                        src={image || "/placeholder.svg"}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discount > 0 && (
                        <div
                            className="absolute top-2 right-2 bg-destructive text-destructive-foreground px-2 py-1 rounded text-xs font-bold">
                            -{discount}%
                        </div>
                    )}
                    <div
                        className="absolute bottom-2 left-2 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-xs">
                        {sold.toLocaleString()} sold
                    </div>
                </div>

                {/* Content */}
                <div className="p-3 flex-1 flex flex-col">
                    {/* Title */}
                    <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-2 h-10">{name}</h3>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-2">
                        <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    size={14}
                                    className={i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}
                                />
                            ))}
                        </div>
                        <span className="text-xs text-muted-foreground">({reviews})</span>
                    </div>

                    {/* Price */}
                    <div className="mb-3 flex-1 flex items-end">
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-primary">${price.toFixed(2)}</span>
                            {originalPrice > price && (
                                <span
                                    className="text-xs text-muted-foreground line-through">${originalPrice.toFixed(2)}</span>
                            )}
                        </div>
                    </div>

                    {/* Add to Cart Button */}
                    <Button
                        size="sm"
                        className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
                        onClick={handleAddToCart}
                    >
                        <ShoppingCart size={16} className="mr-2"/>
                        Add to Cart
                    </Button>
                </div>
            </div>
        </Link>
    )
}
