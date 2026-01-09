"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { use, useEffect, useState } from "react"
import { notFound, useRouter } from "next/navigation"
import { clearAccessToken, getAccessToken, UserResponse, CartItem, cart, OrderResponse, PaymentResponse, PaymentMethod } from "@/types"
import { getUserByAccessToken } from "@/api/user"
import { useMounted } from "@/hooks/use-mounted"
import { createOrder, getOrder, payOrder } from "@/api/order"
import { getPayment } from "@/api/payment"
import { Button } from "@/components/ui/button"
import Link from "next/link";
import { QRCodeSVG } from 'qrcode.react';

export default function OrderPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = use(params);
    const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
    const [user, setUser] = useState<UserResponse | undefined>(undefined);
    const [order, setOrder] = useState<OrderResponse | undefined>(undefined);
    const [payment, setPayment] = useState<PaymentResponse | undefined>(undefined);
    const [switching, setSwitching] = useState(false);
    const [paying, setPaying] = useState(false);
    const router = useRouter();
    const mounted = useMounted();

    const handleSwitchMethod = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!order || !payment) return;
        setSwitching(true);
        try {
            const newOrder = await createOrder({
                productManagerEmail: order.productManagerEmail,
                customerEmail: order.customerEmail,
                name: order.name,
                phone: order.phone,
                address: order.address,
                province: order.province,
                items: order.items,
                method: payment.method == "card" ? "qr" : "card"
            });
            router.push(`/order/${newOrder.data._id}`);
        } catch (error) {
            alert(error);
        }
        setSwitching(false);
    }

    const handleCheckOrder = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!order || !payment) return;
        setPaying(true);
        try {
            await payOrder(order._id);
            const fetchOrder = await getOrder(resolvedParams.id);
            const fetchPayment = await getPayment(fetchOrder.data.paymentId!);
            setOrder(fetchOrder.data);
            setPayment(fetchPayment.data);
            for (let i = 0; i < fetchOrder.data.items.length; i++) {
                cart.remove(fetchOrder.data.items[i].productId);
            }
        } catch (error) {
            alert(error);
        }
        setPaying(false);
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

                const fetchOrder = await getOrder(resolvedParams.id);
                const fetchPayment = await getPayment(fetchOrder.data.paymentId!);
                setOrder(fetchOrder.data);
                setPayment(fetchPayment.data);
                if (fetchOrder.data.status == "delivered" || fetchOrder.data.status == 'paid') {
                    for (let i = 0; i < fetchOrder.data.items.length; i++) {
                        cart.remove(fetchOrder.data.items[i].productId);
                    }
                }
            } catch (error) {
                notFound()
            }

        })()
    }, [resolvedParams.id])

    if (!mounted || !order || !payment) {
        return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    }

    if (mounted && order) {
        if (order.status == "paid" || order.status == 'delivered') {
            return <main className="flex-1 flex items-center justify-center p-4 mt-40">
                <div className="max-w-md w-full text-center space-y-6 p-8 border rounded-2xl bg-card shadow-sm">
                    <div className="flex justify-center">
                        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center shadow-inner">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="40" height="40"
                                viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" strokeWidth="3"
                                strokeLinecap="round" strokeLinejoin="round"
                            >
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold tracking-tight">Thanh toán hoàn tất!</h2>
                        <p className="text-sm font-medium text-muted-foreground">Kiểm tra mail để cancel order và liên hệ product owner để được hoàn tiền</p>
                    </div>
                    <div className="pt-4">
                        <Button
                            onClick={() => router.push('/cart')}
                            className="h-10 font-semibold"
                        >
                            Quay lại giỏ hàng
                        </Button>
                    </div>
                </div>
            </main>
        }
    }

    return (
        mounted && order && payment && <div className="flex flex-col min-h-screen">
            <Header
                user={user}
                onSetUser={setUser}
                cartItems={cartItems}
                navigateToLogin={true}
            />

            <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
                <h1 className="text-3xl font-bold text-foreground mb-8">Your Order</h1>
                <div className="w-full flex gap-6">
                    <div className="w-3/7 border border-border bg-card rounded-lg p-8 flex flex-col">
                        <h2 className="text-xl font-semibold mb-8">Delivery Info</h2>
                        <div className="flex gap-3 flex-col h-70">
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Product Owner Email:</span>
                                <span className="text-l font-semibold">{order.productManagerEmail}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Your Email:</span>
                                <span className="text-l font-semibold">{order.customerEmail}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Your Name:</span>
                                <span className="text-l font-semibold">{order.name}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Phone Number:</span>
                                <span className="text-l font-semibold">{order.phone}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Your Address:</span>
                                <span className="text-l font-semibold">{order.address}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Province:</span>
                                <span className="text-l font-semibold">{order.province}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Total:</span>
                                <span className="text-l font-semibold">{payment.value.toLocaleString()} VND</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-sm text-muted-foreground">Method:</span>
                                <span className="text-l font-semibold">{payment.method}</span>
                            </div>
                        </div>
                        <Button
                            className="mt-6 h-10 text-primary border-primary hover:bg-primary/5"
                            variant={"outline"}
                            disabled={switching}
                            onClick={handleSwitchMethod}
                        >
                            {switching ? "Switching..." : `Switch to ${payment.method == "card" ? "QR" : "Card"}`}
                        </Button>
                    </div>
                    <div className="w-2/3 border border-border bg-card rounded-lg p-8 flex flex-col">
                        <h2 className="text-xl font-semibold mb-8">Payment</h2>
                        <div className="flex gap-3 flex-col h-70">
                            <div className="flex text-muted-foreground justify-between items-center">
                                Link:
                                <Link
                                    href={payment.method == "qr" ? payment.data.checkoutUrl : payment.data.approve.url}
                                    target="_blank"
                                    className="text-primary hover:underline font-sans ml-1 break-all"
                                >
                                    {payment.method == "qr" ? payment.data.checkoutUrl : payment.data.approve.url}
                                </Link>
                            </div>
                            <div className="flex justify-center items-center py-6 ">
                                {payment.method === "qr" && payment.data.qrCode ? (
                                    <div className="flex flex-col items-center gap-4">
                                        <Link
                                            href={payment.data.checkoutUrl}
                                            className="p-3 border-4 border-black rounded-lg bg-white"
                                            target="_blank"
                                        >
                                            <QRCodeSVG
                                                value={payment.data.qrCode}
                                                size={180}
                                                level="H"
                                                className="cursor-pointer"
                                            />
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3 py-4">
                                        <Link
                                            href={payment.data.approve.url}
                                            target="_blank"
                                            className="w-56 h-32 bg-linear-to-br from-zinc-800 to-black rounded-xl p-4 text-white shadow-2xl relative overflow-hidden border border-white/10"
                                        >
                                            <div className="absolute top-4 right-4 w-8 h-5 bg-yellow-600/40 rounded-sm italic text-[6px] flex items-center justify-center border border-yellow-500/20">CHIP</div>
                                            <div className="mt-8 font-mono tracking-[0.2em] text-sm uppercase">**** **** **** {order?._id.slice(-4)}</div>
                                            <div className="mt-4 flex justify-between items-center">
                                                <span className="text-[9px] font-sans opacity-80 tracking-wider uppercase">{user?.name || "VALUED CUSTOMER"}</span>
                                                <div className="flex">
                                                    <div className="w-5 h-5 rounded-full bg-orange-600/90 shadow-sm"></div>
                                                    <div className="w-5 h-5 rounded-full bg-yellow-500/80 -ml-2 shadow-sm"></div>
                                                </div>
                                            </div>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                        <Button
                            className="mt-6 h-10 text-primary border-primary hover:bg-primary/5"
                            variant={"outline"}
                            disabled={paying}
                            onClick={handleCheckOrder}
                        >
                            {paying ? "Checking..." : `I have already paid.`}
                        </Button>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
