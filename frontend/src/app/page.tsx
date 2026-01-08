"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { HeroBanner } from "@/components/hero-banner"
import { ProductCard } from "@/components/product-card"
import { CartSidebar } from "@/components/cart-sidebar";
import { ProductResponse, categories, priceRange, getAccessToken, clearAccessToken, CartItem } from "@/types";
import { getProductsByIds, getProductsWithAdditional } from "@/api/product";
import { cart } from "@/types";
import type { UserResponse } from "@/types"
import { getUserByAccessToken } from "@/api/user"
import { Button } from "@/components/ui/button"
import { Pagination } from "@/components/pagnition"

export default function HomePage() {
    const [selectedCategoryId, setSelectedCategoryId] = useState(-1); // -1 = All
    const [searchKeyword, setSearchKeyword] = useState<string>("");

    const [products, setProducts] = useState<ProductResponse[]>([]);

    const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);

    const [page, setPage] = useState(0);
    const [pageToView, setPageToView] = useState(0);
    const [limit] = useState(20);

    const [error, setError] = useState<string | null>(null);

    const [selectedPriceRangeIndex, setSelectedPriceRangeIndex] = useState(0);

    const [user, setUser] = useState<UserResponse | undefined>(undefined);

    const handleCategoryChange = (id: number) => {
        setSelectedCategoryId(id);
        setSearchKeyword("");
        setSelectedPriceRangeIndex(0);
        setPage(0)
    }

    const handleSearch = (keyword: string) => {
        setSearchKeyword(keyword);
        setSelectedPriceRangeIndex(0);
        setPage(0)
    }

    const handlePriceRangeChange = (id: number) => {
        setSelectedPriceRangeIndex(id);
        setPage(0)
    }

    useEffect(() => {
        let active = true;
        (async () => {
            try {
                const accessToken = getAccessToken();
                if (accessToken && accessToken !== "") {
                    try {
                        const userResponse = await getUserByAccessToken(accessToken);
                        setUser(userResponse.data);
                    } catch {
                        clearAccessToken();
                    }
                }
            } catch (error) { }

            try {
                setError(null)

                let res = await getProductsWithAdditional(selectedCategoryId, searchKeyword, priceRange[selectedPriceRangeIndex].min, priceRange[selectedPriceRangeIndex].max, page * limit, limit);
                const data = res.data;
                const items = data.content

                if (!active) return;
                setProducts(Array.isArray(items) ? items : [])
                setPageToView(page);

                const cartProducts = await getProductsByIds(cart.items.map(item => item._id));
                
            } catch (e: any) {
                if (!active) return
                setError(e?.message || "Failed to load products")
            }
        })()

        return () => {
            active = false
        }
    }, [searchKeyword, selectedCategoryId, page, limit, selectedPriceRangeIndex])

    return (
        <div className="flex flex-col min-h-screen">
            <Header
                user={user}
                onSetUser={setUser}
                onSearch={handleSearch}
                cartItems={cartItems}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
                <HeroBanner />

                {/* Category */}
                <div className="mb-8">
                    <h3 className="text-xl font-semibold text-foreground mb-4">Categories</h3>

                    <div className="flex flex-wrap gap-2">

                        <Button
                            key="__ALL__"
                            variant={"outline"}
                            size="sm"
                            onClick={() => handleCategoryChange(-1)}
                            className={selectedCategoryId === -1 ? "border-primary text-primary hover:bg-transparent hover:text-primary" : "hover:border-primary hover:text-primary hover:bg-transparent"}
                        >
                            All
                        </Button>

                        {categories.map((c, key) => (
                            <Button
                                key={c}
                                variant={"outline"}
                                size="sm"
                                onClick={() => handleCategoryChange(key)}

                                className={selectedCategoryId === key ? "border-primary text-primary hover:bg-transparent hover:text-primary" : "hover:border-primary hover:text-primary hover:bg-transparent"}
                                title={c}
                            >
                                {c}
                            </Button>
                        ))}
                    </div>
                </div>

                {/* Products Grid */}
                <div>
                    {/* Filter price */}
                    <div className="w-full mt-2 mb-6">
                        <div className="inline-flex items-center gap-6 bg-white p-4 rounded-lg border shadow-sm">
                            <h3 className="text-sm font-semibold text-gray-900 whitespace-nowrap">
                                Price range:
                            </h3>

                            <div className="flex flex-wrap gap-3">
                                {priceRange.map((range, key) => {
                                    return (
                                        <Button
                                            key={range.label}
                                            variant={"outline"}
                                            onClick={() => handlePriceRangeChange(key)}
                                            className={selectedPriceRangeIndex === key ? "border-primary text-primary hover:bg-transparent hover:text-primary" : "hover:border-primary hover:text-primary hover:bg-transparent"}
                                        >
                                            {range.label}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {products.map((p) => (
                            <ProductCard
                                key={p._id}
                                _id={p._id}
                                category={p.category}
                                title={p.coreDetails.title}
                                currentPrice={Number(p.coreDetails.currentPrice)}
                                imageUrl={(p.image && p.image.url) ? p.image.url : "/placeholder.svg"}
                                originalValue={Number(p.coreDetails.originalValue)}
                                quantity={p.quantity}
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
                {!error &&
                    <Pagination
                        page={page}
                        onPageChange={setPage}
                        pageToView={pageToView}
                        lastPage={products.length<limit}
                    />
                }

                <div className="fixed bottom-6 right-6 z-50">
                    <CartSidebar
                        cartItems={cartItems}
                        setCartItems={setCartItems}
                    />
                </div>
            </main>

            <Footer />
        </div>
    )
}
