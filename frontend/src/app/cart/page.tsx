"use client"

import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { ChevronDown, ShoppingCart, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"
import { cart, CartItem, clearAccessToken, getAccessToken, OrderFee, provinces, UserResponse } from "@/types"
import { useMounted } from "@/hooks/use-mounted"
import { getUserByAccessToken } from "@/api/user"
import { getProductsByIds } from "@/api/product"
import { calculateFee, createOrder } from "@/api/order"
import { useRouter } from "next/navigation"

export default function CartPage() {
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [owner, setOwner] = useState("");
  const [order, setOrder] = useState<{
    customerEmail: string,
    name: string,
    phone: string,
    address: string,
  }>({
    customerEmail: "",
    name: "",
    phone: "",
    address: "",
  })
  const [province, setProvince] = useState("Hanoi");
  const [fee, setFee] = useState<OrderFee>({ excludeVAT: 0, includeVAT: 0, shippingFee: 0, total: 0 });
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [createOrderStatus, setCreateOrderStatus] = useState<{ message?: string, type: null | "success" | "error" }>({ type: null });
  const mounted = useMounted()
  const router = useRouter()

  const updateQuantity = (item: CartItem, newQuantity: number) => {
    cart.update({ ...item, quantity: newQuantity })
    setCartItems(cart.items);
  }

  const removeItem = (item: CartItem) => {
    cart.remove(item._id);
    setCartItems(cart.items);
  }

  const clearCart = () => {
    cart.clear();
    setCartItems([]);
  }

  const owners = (): string[] => [...new Set(cartItems.map(item => item.owner!))]
  const itemsOfOwner = (email: string): CartItem[] => cartItems.filter(o => o.owner == email);

  const validatePhoneNumber = (phone: string): boolean => {
    const vnf_regex = /^(0|\+84)(3|5|7|8|9)([0-9]{8})$/;
    return vnf_regex.test(phone.trim());
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateOrderStatus({ type: null });
    if (order.customerEmail.trim() == "") {
      setCreateOrderStatus({ type: "error", message: "Your email missing" });
      return;
    }
    if (order.name.trim() == "") {
      setCreateOrderStatus({ type: "error", message: "Your name missing" });
      return;
    }
    if (!validatePhoneNumber(order.phone)) {
      setCreateOrderStatus({ type: "error", message: "Invalid phone number" });
      return;
    }
    if (order.address.trim() == "") {
      setCreateOrderStatus({ type: "error", message: "Your address missing" });
      return;
    }
    setCreatingOrder(true);
    try {
      const newOrder = await createOrder({
        productManagerEmail: owner,
        customerEmail: order.customerEmail.trim(),
        name: order.name.trim(),
        phone: order.phone,
        address: order.address.trim(),
        province: province,
        items: itemsOfOwner(owner).map(item => ({ productId: item._id, quantity: item.quantity })),
        method: "qr"
      });
      router.push(`/order/${newOrder.data._id}`);
    } catch (error) {
      alert(error);
    }
    setCreatingOrder(false);
  }

  useEffect(() => {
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

        const cartCurrent = cart.items;
        if (cartCurrent.length > 0) {
          const cartProducts = await getProductsByIds(cartCurrent.map(item => item._id));
          for (let i = 0; i < cartCurrent.length; i++) {
            if (cartProducts.data.content[i] == undefined) cart.remove(cartCurrent[i]._id);
            cart.update({
              _id: cartProducts.data.content[i]!._id,
              category: cartProducts.data.content[i]!.category,
              title: cartProducts.data.content[i]!.coreDetails.title,
              quantity: cartCurrent[i].quantity,
              currentPrice: cartProducts.data.content[i]!.coreDetails.currentPrice,
              imageUrl: cartProducts.data.content[i]!.image ? cartProducts.data.content[i]!.image.url : "/placeholder.svg",
              owner: cartProducts.data.content[i]!.owner,
              productQuantity: cartProducts.data.content[i]!.quantity,
            })
          }

          setCartItems(cart.items);
          setOwner(owners()[0]);
        }
      } catch (error) {
      }
    })();
  }, [])

  useEffect(() => {
    if (itemsOfOwner(owner).length == 0) setOwner(owners()[0]);
  }, [cartItems]);

  useEffect(() => {
    (async () => {
      try {
        const fetchFee = await calculateFee({ items: itemsOfOwner(owner).map(item => ({ productId: item._id, quantity: item.quantity })), province: province })
        setFee(fetchFee.data);
      } catch (error) {
        alert(error);
      }
    })()
  }, [cartItems, province])

  if (!mounted) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header
          user={user}
          onSetUser={setUser}
          cartItems={cartItems}
        />
        <main className="flex-1" />
        <Footer />
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header
          user={user}
          onSetUser={setUser}
          cartItems={cartItems}
        />

        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <ShoppingCart size={64} className="mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-bold text-foreground mb-2">Your cart is empty</h2>
            <p className="text-muted-foreground mb-6">Start shopping to add items to your cart</p>
            <Link href="/">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </main>

        <Footer />
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <h1 className="text-3xl font-bold text-foreground mb-8">Shopping Cart</h1>

        <div className="flex w-2/5 gap-6 mb-6 items-center">
          <span className="text-xl font-semibold text-foreground">Product Owner(s)</span>
          <div className="relative flex-1">
            <select
              value={owner}
              onChange={(e) => { setOwner(e.target.value); setCartItems(cart.items) }}
              className={`w-full h-10 px-4 border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-primary transition-all font-medium`}
            >
              {owners().map((o, key) => (
                <option key={key} value={o} className="font-medium">{o}</option>
              ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
              <ChevronDown size={16} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 bg-card rounded-lg p-6 border border-border">
            {itemsOfOwner(owner).map((item) => (
              <div key={item._id} className="flex gap-4 py-4 border-b border-border">
                {/* Image */}
                <div className="w-24 h-24 bg-muted rounded-lg overflow-hidden shrink-0">
                  <img src={item.imageUrl || "/placeholder.svg"} alt={item.title} className="w-full h-full object-cover" />
                </div>

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{item.title}</h3>
                  <p className="text-primary font-bold mt-1">{item.currentPrice.toLocaleString()} VND</p>

                  {/* Quantity Selector */}
                  <div className="flex items-center gap-2 mt-3">
                    <Button variant="outline" size="sm" onClick={() => updateQuantity(item, Math.max(1, item.quantity - 1))}>
                      -
                    </Button>
                    <span className="px-3 py-1 bg-muted rounded text-sm font-semibold">{item.quantity}</span>
                    <Button variant="outline" size="sm" onClick={() => updateQuantity(item, item.quantity + 1)}>
                      +
                    </Button>
                    {item.quantity > item.productQuantity! &&
                      <span className="text-sm text-red-500 font-semibold">Out of stock</span>
                    }
                  </div>
                </div>

                {/* Price & Delete */}
                <div className="text-right">
                  <p className="text-lg font-bold text-foreground">{(item.currentPrice * item.quantity).toLocaleString()} VND</p>
                  <Button variant="ghost" size="sm" onClick={() => removeItem(item)} className="text-destructive mt-2">
                    <Trash2 size={18} />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-6">
            <div className="bg-card rounded-lg p-6 border border-border h-fit">
              <h2 className="text-xl font-bold text-foreground mb-4">Delivery</h2>
              <div className="flex w-full items-center justify-between mb-2">
                <span className="text-sm">Your email</span>
                <input
                  type="email"
                  placeholder="a@gmail.com"
                  value={order.customerEmail}
                  onChange={(e) => setOrder({ ...order, customerEmail: e.target.value })}
                  className="text-sm w-2/3 px-4 h-8 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                />
              </div>
              <div className="flex w-full items-center justify-between mb-2">
                <span className="text-sm">Your name</span>
                <input
                  type="text"
                  placeholder="Trúc Anh Đào"
                  value={order.name}
                  onChange={(e) => setOrder({ ...order, name: e.target.value })}
                  className="text-sm w-2/3 px-4 h-8 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                />
              </div>
              <div className="flex w-full items-center justify-between mb-2">
                <span className="text-sm">Phone number</span>
                <input
                  type="text"
                  placeholder="0916215910"
                  value={order.phone}
                  onChange={(e) => setOrder({ ...order, phone: e.target.value })}
                  className="text-sm w-2/3 px-4 h-8 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                />
              </div>
              <div className="flex w-full items-center justify-between mb-2">
                <span className="text-sm">Your address</span>
                <input
                  type="text"
                  placeholder="Hai Ba Trung"
                  value={order.address}
                  onChange={(e) => setOrder({ ...order, address: e.target.value })}
                  className="text-sm w-2/3 px-4 h-8 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                />
              </div>
              <div className="flex w-full items-center justify-between mb-2">
                <span className="text-sm">Province</span>
                <div className="relative flex w-2/3">
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className={`text-sm w-full px-4 h-8 border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-primary transition-all font-medium`}
                  >
                    {provinces.map((o, key) => (
                      <option key={key} value={o} className="font-medium">{o}</option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                    <ChevronDown size={16} />
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-card rounded-lg p-6 border border-border h-fit">
              <h2 className="text-xl font-bold text-foreground mb-4">Order Summary</h2>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-semibold text-foreground">{fee.excludeVAT.toLocaleString() + " VND"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping:</span>
                  <span className="font-semibold text-foreground">{fee.shippingFee.toLocaleString() + " VND"}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax:</span>
                  <span className="font-semibold text-foreground">{(fee.includeVAT - fee.excludeVAT).toLocaleString() + " VND"}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between text-lg">
                  <span className="font-bold text-foreground">Total:</span>
                  <span className="font-bold text-primary text-xl">{fee.total.toLocaleString() + " VND"}</span>
                </div>
              </div>

              <div className="mb-4">
                <Button size="lg" disabled={creatingOrder} className="w-full" onClick={handleCreateOrder}>
                  {creatingOrder ? "Creating Order..." : "Create Order"}
                </Button>
                {createOrderStatus.type &&
                  <p className={`pt-2 text-sm font-medium animate-in fade-in duration-300 ${createOrderStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                    {createOrderStatus.message}
                  </p>
                }
              </div>


              <Button variant="outline" size="lg" className="w-full bg-transparent mb-4" onClick={clearCart}>
                Clear Cart
              </Button>

              <Link href="/" className="block">
                <Button variant="outline" size="lg" className="w-full bg-transparent">
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
