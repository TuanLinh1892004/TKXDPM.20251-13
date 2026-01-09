"use client"

import Link from "next/link"
import { ArrowRight, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Pagination as Pag, PaginationContent, PaginationItem, PaginationNext, PaginationPrevious } from "./ui/pagination"

interface PaginationProps {
    page: number,
    onPageChange: (u: number) => void,
    pageToView: number,
    lastPage?: boolean
}

export function Pagination({ page, onPageChange, pageToView, lastPage }: PaginationProps) {

    return (
        <Pag className="mt-6">
            <PaginationContent className="flex w-full items-center justify-between">
                {/* Previous */}
                <PaginationItem className="flex-1 flex justify-start">
                    <PaginationPrevious
                        href="#"
                        onClick={(e) => {
                            e.preventDefault()
                            onPageChange(Math.max(page - 1, 0))
                        }}
                    />
                </PaginationItem>

                {/* Current page */}
                <PaginationItem className="flex-none">{pageToView + 1}</PaginationItem>

                {/* Next */}
                <PaginationItem className="ml-auto flex-1 flex justify-end">
                    <PaginationNext
                        href="#"
                        onClick={(e) => {
                            e.preventDefault()
                            if (lastPage != undefined && !lastPage) onPageChange(page + 1)
                        }}
                    />
                </PaginationItem>
            </PaginationContent>
        </Pag>
    )
}
