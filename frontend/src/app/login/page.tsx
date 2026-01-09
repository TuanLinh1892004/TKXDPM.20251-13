"use client"

import type React from "react"

import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Mail, Lock, Eye, EyeOff } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { cart, CartItem, clearAccessToken, clearLoginData, getAccessToken, getLoginData, setAccessToken, setLoginData } from "@/types"
import { getUserByAccessToken, requestResetPassword } from "@/api/user"
import { login } from "@/api/auth"

export default function LoginPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("");
    setSuccessMessage("");

    if (!email.trim() || !password.trim()) {
      setError("Vui lòng nhập đầy đủ Email và Password.");
      setIsLoading(false);
      return;
    }

    try {
      if (rememberMe) setLoginData(email, password);
      else clearLoginData();

      const data = await login({ email: email, password: password })
      setAccessToken(data.data.accessToken);
      router.push("/")
    } catch (error) {
      setError("Email hoặc mật khẩu không chính xác. Vui lòng thử lại!");
    }
    finally {
      setIsLoading(false)
    }
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("");
    setSuccessMessage("Vui lòng đợi trong giây lát...");

    if (!email.trim()) {
      setError("Vui lòng nhập Email để đặt lại mật khẩu.");
      return;
    }

    try {
      await requestResetPassword(email);
      setSuccessMessage("Yêu cầu đã được gửi! Vui lòng kiểm tra email của bạn để nhận link reset mật khẩu.");
    } catch (error) {
      setSuccessMessage("");
      setError("Email không tồn tại hoặc có lỗi xảy ra. Vui lòng thử lại!");
    }
  }

  useEffect(() => {

    const accessToken = getAccessToken();
    (async () => {
      if (accessToken && accessToken !== "") {
        try {
          await getUserByAccessToken(accessToken);
          router.push("/")
        } catch {
          clearAccessToken();
        }
      }
    })()

    const { email, password } = getLoginData();
    if (email !== "") {
      setEmail(email);
      setPassword(password);
      setRememberMe(true);
    }
  }, [])

  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        cartItems={cartItems}
      />

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          {/* Login Card */}
          <div className="bg-card rounded-lg border border-border p-8 shadow-lg">
            {/* Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
              <p className="text-muted-foreground">Sign in to your AIMS account</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Field */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-10 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border border-border"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="text-muted-foreground">Remember me</span>
                </label>
                <Link
                  href="#"
                  onClick={handleForgotPassword}
                  className="text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Display Success Message */}
              {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-600 text-sm p-3 rounded-lg mb-4 flex items-center gap-2 animate-in fade-in zoom-in duration-200">
                  <span className="font-medium">{successMessage}</span>
                </div>
              )}

              {/* Display Error */}
              {error && (
                <div className="bg-destructive/10 border border-destructive text-destructive text-sm p-3 rounded-lg mb-4 flex items-center gap-2 animate-in fade-in zoom-in duration-200">
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Login Button */}
              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/69 text-primary-foreground"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
