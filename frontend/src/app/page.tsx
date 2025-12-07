"use client"

import {useEffect, useState} from "react"
import {Header} from "@/components/header"
import {Footer} from "@/components/footer"
import {HeroBanner} from "@/components/hero-banner"
import {CategoryFilter} from "@/components/category-filter"
import {ProductCard} from "@/components/product-card"
import {CartSidebar} from "@/components/cart-sidebar";
import {VendorProductResponse, Pagination as PageMeta} from "@/types";
import {searchVendorProducts} from "@/api/vendor-product";
import {AppPagination} from "@/components/app-pagination";


export default function HomePage() {
    const [selectedCategoryId, setSelectedCategoryId] = useState<string>("") // "" = All
    const [searchKeyword, setSearchKeyword] = useState<string>("")

    const [products, setProducts] = useState<VendorProductResponse[]>([])
    const [pageData, setPageData] = useState<PageMeta<VendorProductResponse> | null>(null)

    const [page, setPage] = useState(0)
    const [limit] = useState(20)

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleSearch = (keyword: string) => {
        setSearchKeyword(keyword)
        setPage(0)
    }

    const handleCategoryChange = (id: string) => {
        setSelectedCategoryId(id)
        setPage(0)
    }

    useEffect(() => {
        let active = true
        ;(async () => {
            try {
                setLoading(true)
                setError(null)

                const res = await searchVendorProducts({
                    page,
                    limit,
                    keyword: searchKeyword || undefined,
                    categoryId: selectedCategoryId || undefined,
                })

                const data = res.data
                const items = (data?.content ?? data) as VendorProductResponse[]

                if (!active) return
                setPageData(data)
                setProducts(Array.isArray(items) ? items : [])
            } catch (e: any) {
                if (!active) return
                setError(e?.message || "Failed to load products")
            } finally {
                if (active) setLoading(false)
            }
        })()

        return () => {
            active = false
        }
    }, [searchKeyword, selectedCategoryId, page, limit])


        return (
        <div className="flex flex-col min-h-screen">
            <Header
                onSearch={handleSearch}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <CategoryFilter onCategoryChange={handleCategoryChange}/>

                <HeroBanner/>

                {/* Products Grid */}
                <div>
                    <h2 className="text-2xl font-bold text-foreground mb-6">
                        {selectedCategoryId === "All" ? "Featured Products" : selectedCategoryId}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {products.map((p) => (
                            <ProductCard
                                id={p.vendorProductId}
                                name={p.name}
                                price={Number(p.price)}
                                image={p.url}
                                brand={p.brand}
                                originalPrice= {Number(p.price)}
                                rating= {Number(100)}
                                reviews= {Number(100)}
                                sold= {Number(100)}
                            />
                        ))}
                    </div>
                </div>

                {!products.length && !error && (
                    <p className="text-muted-foreground mt-4">
                        No products found.
                    </p>
                )}

                {/* Pagination controls */}
                {pageData && pageData.totalPages > 0 && (
                    <AppPagination
                        pageData={pageData}
                        onPageChange={setPage}
                    />
                )}

                <div className="fixed bottom-6 right-6 z-50">
                    <CartSidebar />
                </div>
            </main>

            <Footer/>
        </div>
    )
}
