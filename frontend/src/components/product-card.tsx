"use client"

import type React from "react"

import Link from "next/link"
import {Star, ShoppingCart} from "lucide-react"
import {Button} from "@/components/ui/button"
import {useState} from "react"
import { Cart, CartItem } from "@/types/cart"
import { categories, Category } from "@/types"

interface ProductCardProps {
    _id: string;
    category: Category;
    title: string;
    currentPrice: number;
    originalValue: number;
    imageUrl: string;
    quantity: number;
}

export function ProductCard({_id, category, title, currentPrice, originalValue, imageUrl, quantity}: ProductCardProps) {
    const [isHovered, setIsHovered] = useState(false)
    const discount = Math.round(((originalValue - currentPrice) / originalValue) * 100 * 10) / 10

    return (
        <Link href={`/product/${category}/${_id}`}>
            <div
                className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-shadow cursor-pointer h-full flex flex-col"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                {/* Image Container */}
                <div className="relative bg-muted h-48 overflow-hidden group">
                    <img
                        src={imageUrl || "/placeholder.svg"}
                        alt={title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discount > 0 && (
                        <div className="absolute top-2 right-2 bg-destructive text-primary-foreground px-2 py-1 rounded text-xs font-bold">
                            -{discount}%
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-3 flex-1 flex flex-col">
                    {/* Title */}
                    <h3 className="font-semibold text-sm text-foreground line-clamp-2 h-11">{categories[category]}: {title}</h3>
                    {/* Available */}
                    <h3 className="font-semibold text-sm text-foreground line-clamp-2 h-6">Available: {quantity}</h3>
                    {/* Price */}
                    <div className="flex-1 flex items-end">
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-primary">{currentPrice.toLocaleString()} VND</span>
                            {originalValue > currentPrice && (
                                <span className="text-xs text-muted-foreground line-through">{originalValue.toLocaleString()} VND</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    )
}
