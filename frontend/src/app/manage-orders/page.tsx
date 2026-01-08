"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { User, Mail, Lock, EyeOff, Eye } from "lucide-react"
import AccountSidebar from "@/components/account-sidebar"
import { clearAccessToken, getAccessToken, UserResponse, role, CartItem, cart } from "@/types"
import { getUserByAccessToken, updateUser, changePassword } from "@/api/user"

export default function ManageOrdersPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);

  const [user, setUser] = useState<UserResponse | undefined>(undefined);

  const router = useRouter();

  useEffect(() => {
    const accessToken = getAccessToken();
    if (!accessToken || accessToken === "") router.push("/login");
    (async () => {
      try {
        const userResponse = await getUserByAccessToken(accessToken!);
        setUser(userResponse.data);
      } catch {
        clearAccessToken();
        router.push("/login");
      }
    })()
  }, [])

  if (user && (!role.productManager(user.roleBitmask) || (!role.administrator(user.roleBitmask) && user.blocked))) {
    return <div className="min-h-screen flex items-center justify-center">You don't have permission to view this page</div>;
  }

  return (
    user && <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
        navigateToLogin={true}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Manager Orders</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <AccountSidebar
            user={user}
            onSetUser={setUser}
          />

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">

          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
