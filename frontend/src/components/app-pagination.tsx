"use client"

import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination"
import type { Pagination as PageMeta } from "@/types"

type AppPaginationProps<T> = {
    pageData: PageMeta<T> | null
    onPageChange: (page: number) => void // 0-based
}

export function AppPagination<T>({ pageData, onPageChange }: AppPaginationProps<T>) {
    if (!pageData || pageData.totalPages <= 0) return null

    const current = pageData.number        // 0-based
    const total = pageData.totalPages      // tổng trang
    const last = total - 1

    const pages: (number | "ellipsis")[] = []

    if (total <= 5) {
        // <= 5 trang: hiện full
        for (let i = 0; i < total; i++) {
            pages.push(i)
        }
    } else {
        // > 5 trang
        if (current <= 2) {
            // 3 trang đầu: 1 2 3 ... last
            pages.push(0, 1, 2, "ellipsis", last)
        } else if (current >= last - 2) {
            // 3 trang cuối: 1 ... n-2 n-1 n
            pages.push(0, "ellipsis", last - 2, last - 1, last)
        } else {
            // ở giữa: 1 ... x ... last
            pages.push(0, "ellipsis", current, "ellipsis", last)
        }
    }

    return (
        <Pagination className="mt-6">
            <PaginationContent>
                {/* Previous */}
                <PaginationItem>
                    <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                            e.preventDefault()
                            if (!pageData.first) {
                                onPageChange(Math.max(current - 1, 0))
                            }
                        }}
                    />
                </PaginationItem>

                {/* page items */}
                {pages.map((item, idx) => {
                    if (item === "ellipsis") {
                        return (
                            <PaginationItem key={`ellipsis-${idx}`}>
                                <PaginationEllipsis />
                            </PaginationItem>
                        )
                    }

                    const p = item // 0-based
                    return (
                        <PaginationItem key={p}>
                            <PaginationLink
                                href="#"
                                isActive={p === current}
                                onClick={(e) => {
                                    e.preventDefault()
                                    if (p !== current) {
                                        onPageChange(p)
                                    }
                                }}
                            >
                                {p + 1} {/* hiển thị base 1 */}
                            </PaginationLink>
                        </PaginationItem>
                    )
                })}

                {/* Next */}
                <PaginationItem className="ml-auto">
                    <PaginationNext
                        href="#"
                        onClick={(e) => {
                            e.preventDefault()
                            if (!pageData.last) {
                                onPageChange(current + 1)
                            }
                        }}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pagination>
    )
}
