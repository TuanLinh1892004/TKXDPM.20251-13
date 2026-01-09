"use client"

import { useEffect, useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
// import { getVariantsByVendorProduct } from "@/api/product-variant"
// import type { ProductVariantResponse } from "@/types"

// type VariantSelectorDialogProps = {
//     open: boolean
//     onOpenChange: (open: boolean) => void
//     vendorProductId: string
//     productName: string
//     onConfirm: (variant: ProductVariantResponse, quantity: number) => void
// }

export function VariantSelectorDialog(
    {
        open,
        onOpenChange,
        vendorProductId,
        productName,
        onConfirm,
    }: /*VariantSelectorDialogProps*/ any) {
    // const [variants, setVariants] = useState<ProductVariantResponse[]>([])
    // const [loading, setLoading] = useState(false)
    // const [error, setError] = useState<string | null>(null)
    // const [selectedId, setSelectedId] = useState<string | null>(null)
    // const [quantity, setQuantity] = useState<number>(1)

    // useEffect(() => {
    //     if (!open) return
    //     let active = true

    //         ; (async () => {
    //             try {
    //                 setLoading(true)
    //                 setError(null)
    //                 const res = await getVariantsByVendorProduct(vendorProductId)
    //                 if (!active) return
    //                 setVariants(res.data ?? [])
    //                 // default chọn variant đầu tiên
    //                 if (res.data && res.data.length > 0) {
    //                     setSelectedId(res.data[0].variantId)
    //                 }
    //             } catch (e: any) {
    //                 if (!active) return
    //                 setError(e?.message || "Failed to load variants")
    //             } finally {
    //                 if (active) setLoading(false)
    //             }
    //         })()

    //     return () => {
    //         active = false
    //     }
    // }, [open, vendorProductId])

    // const handleConfirm = () => {
    //     if (!selectedId) return
    //     const variant = variants.find((v) => v.variantId === selectedId)
    //     if (!variant) return
    //     onConfirm(variant, quantity)
    //     onOpenChange(false)
    // }

    // return (
    //     <Dialog open={open} onOpenChange={onOpenChange}>
    //         <DialogContent>
    //             <DialogHeader>
    //                 <DialogTitle>Choose variant</DialogTitle>
    //             </DialogHeader>

    //             <div className="space-y-3">
    //                 <p className="text-sm text-muted-foreground">
    //                     {productName}
    //                 </p>

    //                 {loading && <p className="text-sm text-muted-foreground">Loading variants...</p>}
    //                 {error && <p className="text-sm text-destructive">{error}</p>}

    //                 {!loading && !error && variants.length === 0 && (
    //                     <p className="text-sm text-muted-foreground">No variants available.</p>
    //                 )}

    //                 {!loading && variants.length > 0 && (
    //                     <div className="space-y-2 max-h-64 overflow-y-auto">
    //                         {variants.map((v) => (
    //                             <button
    //                                 key={v.variantId}
    //                                 type="button"
    //                                 onClick={() => setSelectedId(v.variantId)}
    //                                 className={`w-full text-left border rounded-md p-2 text-sm flex items-center justify-between ${selectedId === v.variantId
    //                                         ? "border-primary bg-primary/5"
    //                                         : "border-border"
    //                                     }`}
    //                             >
    //                                 <div>
    //                                     <div className="font-medium">
    //                                         {v.sku || "Variant"}
    //                                     </div>
    //                                     {v.attributesJson && (
    //                                         <div className="text-xs text-muted-foreground">
    //                                             {Object.entries(v.attributesJson)
    //                                                 .map(([k, val]) => `${k}: ${String(val)}`)
    //                                                 .join(" • ")}
    //                                         </div>
    //                                     )}
    //                                 </div>
    //                                 <div className="text-sm font-semibold text-primary">
    //                                     ${Number(v.price ?? 0).toFixed(2)}
    //                                 </div>
    //                             </button>
    //                         ))}
    //                     </div>
    //                 )}

    //                 {/* Quantity */}
    //                 <div className="flex items-center gap-2 mt-2">
    //                     <span className="text-sm">Quantity:</span>
    //                     <Button
    //                         type="button"
    //                         variant="outline"
    //                         size="icon"
    //                         onClick={() => setQuantity((q) => Math.max(1, q - 1))}
    //                     >
    //                         -
    //                     </Button>
    //                     <span className="w-8 text-center text-sm">{quantity}</span>
    //                     <Button
    //                         type="button"
    //                         variant="outline"
    //                         size="icon"
    //                         onClick={() => setQuantity((q) => q + 1)}
    //                     >
    //                         +
    //                     </Button>
    //                 </div>
    //             </div>

    //             <DialogFooter>
    //                 <Button
    //                     type="button"
    //                     variant="outline"
    //                     onClick={() => onOpenChange(false)}
    //                 >
    //                     Cancel
    //                 </Button>
    //                 <Button
    //                     type="button"
    //                     disabled={!selectedId}
    //                     onClick={handleConfirm}
    //                 >
    //                     Add to cart
    //                 </Button>
    //             </DialogFooter>
    //         </DialogContent>
    //     </Dialog>
    // )
}
