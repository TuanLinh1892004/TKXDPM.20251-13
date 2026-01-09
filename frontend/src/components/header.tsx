"use client"

import Link from "next/link"
import { ShoppingCart, User, LogOut, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FormEvent, useState } from "react"
import { useMounted } from '@/hooks/use-mounted';
import { CartItem, clearAccessToken, role, UserResponse } from "@/types"
import { useRouter } from "next/navigation"

type HeaderProps = {
    user?: UserResponse
    onSetUser?: (data: UserResponse | undefined) => void
    cartItems?: CartItem[]
    onSearch?: (keyword: string) => void
    navigateToLogin?: boolean
}

export function Header({ user, onSetUser, onSearch, cartItems, navigateToLogin }: HeaderProps) {
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [searchInput, setSearchInput] = useState("")
    const mounted = useMounted();
    const router = useRouter();

    const handleLogout = () => {
        onSetUser?.(undefined)
        clearAccessToken();
        setShowUserMenu(false)
        if (navigateToLogin) router.push('/login');
    }

    const handleSearchSubmit = (e: FormEvent) => {
        e.preventDefault()
        onSearch?.(searchInput.trim()) // bắn keyword lên HomePage
    }

    return (
        <header className="sticky top-0 z-40 bg-white border-b border-border shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                            <span className="text-primary-foreground font-bold text-lg">A</span>
                        </div>
                        <span className="text-xl font-bold text-foreground hidden sm:inline">AIMS</span>
                    </Link>

                    {/* Search Bar */}
                    <form
                        onSubmit={handleSearchSubmit}
                        className="hidden md:flex flex-1 mx-8"
                    >
                        <div className="flex w-full max-w-3xl items-center gap-2">
                            <input
                                type="search"
                                placeholder="Search products..."
                                className="flex-1 px-4 py-2 rounded-lg border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-primary"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}

                            />
                            <Button type="submit" size="sm" className="shrink-0">
                                <Search className="w-4 h-4 mr-1" />
                                Search
                            </Button>
                        </div>
                    </form>

                    {/* Right Actions */}
                    <div className="flex items-center gap-4">
                        <Link href="/cart">
                            <Button variant="ghost" size="sm" className="relative">
                                <ShoppingCart className="w-5 h-5" />
                                {mounted && cartItems && cartItems.length > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-destructive text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                                        {cartItems.length}
                                    </span>
                                )}
                            </Button>
                        </Link>

                        {user ? (
                            <div className="relative">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setShowUserMenu(!showUserMenu)}
                                    className="flex items-center gap-2"
                                >
                                    <User className="w-5 h-5" />
                                    <span className="hidden sm:inline">Account</span>
                                </Button>

                                {showUserMenu && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-40 cursor-default"
                                            onClick={() => setShowUserMenu(false)}
                                        ></div>
                                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg border border-border shadow-lg z-50">
                                            <Link href="/account" className="block px-4 py-2 hover:bg-muted text-sm">
                                                My Account
                                            </Link>
                                            {
                                                user && role.administrator(user.roleBitmask) &&
                                                <Link href="/manage-users" className="block px-4 py-2 hover:bg-muted text-sm">
                                                    Manage Users
                                                </Link>
                                            }

                                            {
                                                user && role.productManager(user.roleBitmask) && (role.administrator(user.roleBitmask) || !user.blocked) &&
                                                <Link href="/manage-products" className="block px-4 py-2 hover:bg-muted text-sm">
                                                    Manage Products
                                                </Link>
                                            }

                                            {
                                                user && role.productManager(user.roleBitmask) && (role.administrator(user.roleBitmask) || !user.blocked) &&
                                                <Link href="/manage-orders" className="block px-4 py-2 hover:bg-muted text-sm">
                                                    Manage Orders
                                                </Link>
                                            }
                                            <hr className="my-2" />
                                            <button
                                                onClick={handleLogout}
                                                className="w-full text-left px-4 py-2 hover:bg-muted text-sm text-destructive flex items-center gap-2"
                                            >
                                                <LogOut size={16} />
                                                Logout
                                            </button>
                                        </div>
                                    </>

                                )}
                            </div>
                        ) : (
                            <div className="flex gap-2">
                                <Link href="/login">
                                    <Button variant="outline" size="sm">
                                        Login
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}
