"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { User, Mail, Lock, EyeOff, Eye, LockIcon } from "lucide-react"
import AccountSidebar from "@/components/account-sidebar"
import { clearAccessToken, getAccessToken, UserResponse, role, CartItem, cart } from "@/types"
import { getUserByAccessToken, updateUser, changePassword } from "@/api/user"

export default function AccountPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);

  const [nameEditing, setNameEditing] = useState(false)
  const [nameInput, setNameInput] = useState("")
  const [nameChanging, setNameChanging] = useState(false);
  const [nameStatus, setNameStatus] = useState<{ message?: string; type: "success" | "error" | null }>({ type: null });

  const [oldPasswordInput, setOldPasswordInput] = useState("");
  const [newPasswordInput, setNewPasswordInput] = useState("");
  const [confirmPasswordInput, setConfirmPasswordInput] = useState("");
  const [passwordEditing, setPasswordEditing] = useState(false);
  const [passwordChanging, setPasswordChanging] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{ message?: string; type: "success" | "error" | null }>({ type: null });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [user, setUser] = useState<UserResponse | undefined>(undefined);

  const router = useRouter();

  const changeName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (nameInput.trim() === "") {
      setNameStatus({ message: "Fill in blanks please", type: "error" })
      return;
    }
    setNameChanging(true);
    setNameStatus({ type: null })

    try {
      const res = await updateUser({ email: user.email, name: nameInput }, getAccessToken()!);
      setUser(res.data);
      setNameStatus({ message: "Name changed successfully!", type: "success" })
    } catch (error) {
      setNameStatus({ message: `Error: ${error}`, type: "error" })
    }

    setNameChanging(false);
  }

  const resetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (oldPasswordInput.trim() === "" || newPasswordInput === "" || confirmPasswordInput === "") {
      setPasswordStatus({ message: "Fill in blanks please", type: "error" })
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordStatus({ message: "Reconfirm password please", type: "error" });
      return;
    }
    setPasswordChanging(true);
    setPasswordStatus({ type: null });
    try {
      const res = await changePassword({ email: user.email, oldPassword: oldPasswordInput, newPassword: newPasswordInput }, getAccessToken()!)
      setUser(res.data);
      setPasswordStatus({ message: "Password changed successfully, check your mail to see the new password", type: "success" });
    } catch (error) {
      setPasswordStatus({ message: `Error: ${error}`, type: "error" });
    }

    setPasswordChanging(false);
  }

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

  return (
    user && <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
        navigateToLogin={true}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">My Account</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <AccountSidebar
            user={user}
            onSetUser={setUser}
          />

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8">
            {/* Profile Section */}
            <div className="bg-card rounded-lg p-8 border border-border">
              <h2 className="text-xl font-bold text-foreground mb-8">Profile Information</h2>

              <div className="space-y-6">
                <div>
                  <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                    <div className="flex-1">
                      <label className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                        <User size={16} /> Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={nameEditing ? nameInput : (user ? user.name : "")}
                        onChange={(e) => setNameInput(e.target.value)}
                        disabled={!nameEditing}
                        placeholder={user ? user.name : ""}
                        className="w-full px-4 py-2 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        required
                      />
                    </div>
                    <div className="flex gap-2">
                      {nameEditing ? (
                        <>
                          <Button
                            onClick={changeName}
                            className="h-10 bg-primary text-primary-foreground hover:bg-primary/69 px-6"
                            disabled={nameChanging}
                          >
                            {nameChanging ? "Saving..." : "Save"}
                          </Button>
                          <Button
                            onClick={() => { setNameEditing(false); setNameInput(""); setNameStatus({ type: null }) }}
                            variant="outline"
                            className="h-10 border-border hover:bg-muted px-6 text-destructive-foreground"
                            disabled={nameChanging}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <Button
                          onClick={() => { setNameInput(""); setNameEditing(true); }}
                          variant="outline"
                          className="h-10 text-primary border-primary hover:bg-primary/5 px-6"
                        >
                          Edit Name
                        </Button>
                      )}
                    </div>
                  </div>
                  {nameStatus.type && <div className="h-5 mt-2">
                    <p className={`text-xs font-medium animate-in fade-in duration-300 ${nameStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                      {nameStatus.message}
                    </p>
                  </div>
                  }
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <Mail size={16} /> Email
                  </label>
                  <div className="px-4 py-2 bg-muted/30 text-muted-foreground rounded-lg border border-border border-dashed">
                    {user.email}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
                    <LockIcon size={16} /> Blocked
                  </label>
                  <div className="py-2 rounded-lg">
                    <p className={`${(user.blocked)? 'text-red-600':'text-green-600'}`}>{(user.blocked)?"True":"False"}</p>
                  </div>
                </div>
              </div>

              {/* Account Roles Section */}
              <div className="mt-12 pt-8 border-t border-border">
                <h2 className="text-xl font-bold text-foreground mb-6">Account Roles</h2>
                <div className="flex flex-col">
                  {/* Administrator Role */}
                  <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
                    <span className="text-sm font-medium text-foreground">Administrator</span>
                    <span className={`text-sm font-bold ${role.administrator(user.roleBitmask) ? "text-green-600" : "text-destructive"}`}>
                      {role.administrator(user.roleBitmask) ? "True" : "False"}
                    </span>
                  </div>

                  {/* Product Manager Role */}
                  <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
                    <span className="text-sm font-medium text-foreground">Product Manager</span>
                    <span className={`text-sm font-bold ${role.productManager(user.roleBitmask) ? "text-green-600" : "text-destructive"}`}>
                      {role.productManager(user.roleBitmask) ? "True" : "False"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Security Section */}
            <div className="bg-card rounded-lg p-8 border border-border shadow-sm">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <Lock size={24} /> Security
              </h2>

              <div className="space-y-4">
                <div className="p-6 bg-muted/30 rounded-lg border border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-lg text-foreground">Password</p>
                    </div>
                    {!passwordEditing && (
                      <Button
                        onClick={() => { setPasswordEditing(true); setPasswordStatus({ type: null }) }}
                        className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 px-6 h-10 shadow-none font-medium"
                      >
                        Change Password
                      </Button>
                    )}
                  </div>

                  {passwordEditing && (
                    <div className="space-y-4 mt-6 pt-6 border-t border-border/50 animate-in fade-in slide-in-from-top-4 duration-100">
                      <div className="grid grid-cols-1 gap-4">
                        {/* Old Password */}
                        <div>
                          <label className="text-sm font-semibold mb-2 block text-foreground/80">Old Password</label>
                          <div className="relative">
                            <input
                              type={showOldPassword ? "text" : "password"}
                              value={oldPasswordInput}
                              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
                              onChange={(e) => setOldPasswordInput(e.target.value)}
                              required
                            />
                            <button
                              type="button"
                              onClick={() => setShowOldPassword(!showOldPassword)}
                              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                            >
                              {showOldPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                          </div>
                        </div>

                        {/* New Password */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-sm font-semibold mb-2 block text-foreground/80">New Password</label>
                            <div className="relative">
                              <input
                                type={showNewPassword ? "text" : "password"}
                                value={newPasswordInput}
                                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
                                onChange={(e) => setNewPasswordInput(e.target.value)}
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                              >
                                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                              </button>
                            </div>
                          </div>
                          <div>
                            <label className="text-sm font-semibold mb-2 block text-foreground/80">Confirm New Password</label>
                            <div className="relative">
                              <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPasswordInput}
                                className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white"
                                onChange={(e) => setConfirmPasswordInput(e.target.value)}
                                required
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                              >
                                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          onClick={resetPassword}
                          className="bg-primary hover:bg-primary/69 text-primary-foreground px-8"
                          disabled={passwordChanging}
                        >
                          {passwordChanging ? "Saving..." : "Save"}
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => { setOldPasswordInput(""); setNewPasswordInput(""); setConfirmPasswordInput(""); setPasswordEditing(false); setPasswordStatus({ type: null }); }}
                          className="px-8 border-border hover:bg-muted"
                          disabled={passwordChanging}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                  {passwordStatus.type && <div className="h-5 pt-4">
                    <p className={`text-xs font-medium animate-in fade-in duration-300 ${passwordStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                      {passwordStatus.message}
                    </p>
                  </div>
                  }
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
