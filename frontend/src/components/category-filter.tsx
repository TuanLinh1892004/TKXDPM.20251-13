"use client"

import {useState, useEffect} from "react"
import {searchCategory} from "@/api/category"
import {CategoryResponse} from "@/types";
import {Button} from "@/components/ui/button"

type Props = {
    onCategoryChange: (categoryId: string) => void
    limit?: number
}

export function CategoryFilter({onCategoryChange, limit = 100}: Props) {
    const [selectedId, setSelectedId] = useState<string>("__ALL__")
    const [categories, setCategories] = useState<CategoryResponse[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        let active = true
        ;(async () => {
            try {
                setLoading(true)
                setError(null)
                const res = await searchCategory({page: 0, limit})
                if (!active) return
                setCategories(res.data.content ?? [])
            } catch (e: any) {
                if (!active) return
                setError(e?.message || "Failed to load categories")
            } finally {
                if (active) setLoading(false)
            }
        })()
        return () => {
            active = false
        }
    }, [limit])

    const handleSelect = (id: string) => {
        setSelectedId(id)
        onCategoryChange(id === "__ALL__" ? "" : id) // trả rỗng để hiểu là 'All'
    }

    return (
        <div className="mb-8">
            <h3 className="text-sm font-semibold text-foreground mb-4">Categories</h3>

            {error && (
                <p className="text-sm text-destructive mb-3">Could not load categories: {error}</p>
            )}

            <div className="flex flex-wrap gap-2">

                <Button
                    key="__ALL__"
                    variant={selectedId === "__ALL__" ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleSelect("__ALL__")}
                    disabled={loading}
                    className={selectedId === "__ALL__" ? "bg-primary text-primary-foreground" : ""}
                >
                    All
                </Button>

                {loading &&
                    Array.from({length: 6}).map((_, i) => (
                        <Button key={`sk-${i}`} variant="outline" size="sm" disabled className="opacity-60">
                            Loading...
                        </Button>
                    ))}

                {!loading && categories.map((c) => (
                    <Button
                        key={c.categoryId}
                        variant={selectedId === c.categoryId ? "default" : "outline"}
                        size="sm"
                        onClick={() => {
                            setSelectedId(c.categoryId)
                            onCategoryChange(c.categoryId)
                        }}
                        className={selectedId === c.categoryId ? "bg-primary text-primary-foreground" : ""}
                        title={c.description || c.name}
                    >
                        {c.name}
                    </Button>
                ))}
            </div>
        </div>
    )
}
