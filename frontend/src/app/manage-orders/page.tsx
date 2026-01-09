"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ChevronUp, ChevronDown } from "lucide-react"
import AccountSidebar from "@/components/account-sidebar"
import { clearAccessToken, getAccessToken, UserResponse, role, CartItem, cart, OrderResponse } from "@/types"
import { getUserByAccessToken, updateUser, changePassword } from "@/api/user"
import { Pagination } from "@/components/pagnition"
import { deleteOrder, deliverOrder, getOrdersByProductManager, rejectOrder } from "@/api/order"

export default function ManageOrdersPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [page, setPage] = useState(0);
  const [pageToView, setPageToView] = useState(0);
  const [limit, setLimit] = useState(5);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [editOrder, setEditOrder] = useState<OrderResponse | undefined>(undefined);
  const [editingOrder, setEditingOrder] = useState(false);
  const router = useRouter();

  const handleDropDownOrder = (u: OrderResponse) => {
    setEditingOrder(false);
    setEditOrder(editOrder && editOrder._id == u._id ? undefined : u)
  }

  const handleRejectOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOrder || !user) return;
    try {
      await rejectOrder(editOrder._id, getAccessToken()!)
      const fetchOrders = await getOrdersByProductManager(user.email, page * limit, limit);
      setOrders(fetchOrders.data.content);
    } catch (error) {
      alert(error);
    }
  }

  const handleDeliverOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOrder || !user) return;
    try {
      await deliverOrder(editOrder._id, getAccessToken()!)
      const fetchOrders = await getOrdersByProductManager(user.email, page * limit, limit);
      setOrders(fetchOrders.data.content);
    } catch (error) {
      alert(error);
    }
  }

  const handleDeleteOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editOrder || !user) return;
    try {
      await deleteOrder(editOrder._id, getAccessToken()!)
      const fetchOrders = await getOrdersByProductManager(user.email, page * limit, limit);
      setOrders(fetchOrders.data.content);
    } catch (error) {
      alert(error);
    }
  }

  useEffect(() => {
    const accessToken = getAccessToken();
    if (!accessToken || accessToken === "") router.push("/login");
    (async () => {
      let userEmail: string = "";
      try {
        const userResponse = await getUserByAccessToken(accessToken!);
        setUser(userResponse.data);
        userEmail = userResponse.data.email;
      } catch {
        clearAccessToken();
        router.push("/login");
      }

      try {
        const fetchOrders = await getOrdersByProductManager(userEmail, page * limit, limit);
        setOrders(fetchOrders.data.content);
        setPageToView(page);
      } catch (error) {
        setOrders([])
      }
    })()
  }, [page, limit])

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
            {/* Users List */}
            <div className="bg-card rounded-lg p-8 border border-border">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">Orders List</h2>
              {orders.map((u) => (
                <div key={u._id} className="bg-card rounded-lg border border-border overflow-hidden mt-2">
                  <div
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleDropDownOrder(u)}
                  >
                    <div className="flex flex-col gap-2 w-full">
                      <div className="font-medium text-foreground w-1/2 flex">
                        <span className="w-1/2">Customer:</span>
                        <span className="w-1/2">{u.customerEmail}</span>
                      </div>
                      <div className="font-medium text-foreground w-1/2 flex">
                        <span className="w-1/2">Total:</span>
                        <span className="w-1/2">{u.fee.total.toLocaleString()} VND</span>
                      </div>
                      <div className="font-medium text-foreground w-1/2 flex">
                        <span className="w-1/2">Status:</span>
                        <span className={`w-1/2 ${(u.status == "paid" || u.status == "delivered") ? 'text-green-500' : (
                          u.status == "created" ? 'text-blue-500' : 'text-red-500'
                        )}`}>{u.status}</span>
                      </div>
                    </div>

                    {(editOrder && editOrder._id === u._id) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>

                  {/* Dropdown Content */}
                  {editOrder && editOrder._id === u._id &&
                    <div className="p-4 border-t border-border bg-muted/10">
                      <div className="flex items-center justify-between w-1/3">
                        <Button
                          onClick={handleRejectOrder}
                          variant={"outline"}
                          className="text-primary border-primary hover:bg-primary/5"
                          disabled={editingOrder}
                        >
                          Reject
                        </Button>
                        <Button
                          onClick={handleDeliverOrder}
                          variant={"outline"}
                          className="text-primary border-primary hover:bg-primary/5"
                          disabled={editingOrder}
                        >
                          Deliver
                        </Button>
                        <Button
                          onClick={handleDeleteOrder}
                          variant={"outline"}
                          className="text-primary border-primary hover:bg-primary/5"
                          disabled={editingOrder}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  }
                </div>
              ))}
              {/* Pagination controls */}
              <Pagination
                page={page}
                onPageChange={setPage}
                pageToView={pageToView}
                lastPage={orders.length < limit}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
