"use client"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AccountSidebar from "@/components/account-sidebar"
import { clearAccessToken, getAccessToken, UserResponse, role, CartItem, cart, Role } from "@/types"
import { getUserByAccessToken, updateUser, changePassword, getUsers, createUser, setRole, setBlock, deleteUser } from "@/api/user"
import { ChevronDown, ChevronUp, Edit2, Eye, EyeOff, RotateCcw, Save, Shield, Trash2, User, UserPlus, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

export default function ManageUsersPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [page, setPage] = useState(0);
  const [pageToView, setPageToView] = useState(0);
  const [limit, setLimit] = useState(5);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [newUser, setNewUser] = useState({ name: "", email: "" })
  const [newUserCreating, setNewUserCreating] = useState(false);
  const [newUserStatus, setNewUserStatus] = useState<{ message?: string; type: "success" | "error" | null }>({ type: null });
  const [editUser, setEditUser] = useState<{ _id: string, email: string, name: string, roleBitmask: number, blocked: boolean, password: string } | undefined>(undefined);
  const [editingUser, setEditingUser] = useState<{ name: boolean, role: boolean, block: boolean, password: boolean, delete: boolean }>({ name: false, role: false, block: false, password: false, delete: false });
  const [editUserStatus, setEditUserStatus] = useState<{ message?: string; type: "success" | "error" | null; position?: "name" | 'role' | 'password' | 'block' }>({ type: null });
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleCreateNewUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewUserStatus({ type: null })
    if (newUser.name.trim() == "" || newUser.email.trim() == "") {
      setNewUserStatus({ message: "Fill in blanks please", type: "error" })
      return;
    }
    setNewUserCreating(true);
    try {
      await createUser({ email: newUser.email, name: newUser.name }, getAccessToken()!)
      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setNewUserStatus({ message: `Create user ${newUser.email} successfully`, type: "success" })
    } catch (error) {
      setNewUserStatus({ message: `Create user ${newUser.email} error: ${error}`, type: "error" })
    }
    setNewUserCreating(false);
  }

  const handleDropDownUser = (u: UserResponse) => {
    setEditingUser({ name: false, role: false, block: false, password: false, delete: false });
    setEditUserStatus({ type: null });
    setShowPassword(false);
    setEditUser(editUser && editUser._id == u._id ? undefined : { ...u, password: "" })
  }

  const handleEditUserName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setEditUserStatus({ type: null });
    if (editUser.name.trim() == "") {
      setEditUserStatus({ type: "error", message: "Fill in blanks please", position: 'name' })
      return;
    }
    setEditingUser({ ...editingUser, name: true });
    try {
      const updatedUser = (await updateUser({ email: editUser.email, name: editUser.name }, getAccessToken()!)).data;
      setEditUser({ ...updatedUser, password: editUser.password });
      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setEditUserStatus({ message: `Update user ${newUser.email} name successfully`, type: "success", position: 'name' })
    } catch (error) {
      setEditUserStatus({ type: "error", message: `Error: ${error}`, position: 'name' })
    }
    setEditingUser({ ...editingUser, name: false });
  }

  const handleEditUserRole = async (e: React.FormEvent, role: number) => {
    e.preventDefault();
    if (!editUser) return;
    setEditUserStatus({ type: null });
    setEditingUser({ ...editingUser, role: true });
    try {
      const updatedUser = (await setRole({ email: editUser.email, roleBitmask: role }, getAccessToken()!)).data;
      setEditUser({ ...updatedUser, password: editUser.password });
      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setEditUserStatus({ message: `Update user ${newUser.email} role successfully`, type: "success", position: "role" })
    } catch (error) {
      setEditUserStatus({ type: "error", message: `Error: ${error}`, position: "role" })
    }
    setEditingUser({ ...editingUser, role: false });
  }

  const handleEditUserBlock = async (e: React.FormEvent, block: boolean) => {
    e.preventDefault();
    if (!editUser) return;
    setEditUserStatus({ type: null });
    setEditingUser({ ...editingUser, block: true });
    try {
      const updatedUser = (await setBlock({ email: editUser.email, block: block }, getAccessToken()!)).data;
      setEditUser({ ...updatedUser, password: editUser.password });
      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setEditUserStatus({ message: `Update user ${newUser.email} blocked status successfully`, type: "success", position: "block" })
    } catch (error) {
      setEditUserStatus({ type: "error", message: `Error: ${error}`, position: "role" })
    }
    setEditingUser({ ...editingUser, block: false });
  }

  const handleEditUserPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setEditUserStatus({ type: null });
    if (editUser.password.trim() == "") {
      setEditUserStatus({ type: "error", message: "Fill in blanks please", position: 'password' })
      return;
    }
    setEditingUser({ ...editingUser, password: true });
    try {
      const updatedUser = (await changePassword({ email: editUser.email, newPassword: editUser.password, oldPassword: "1" }, getAccessToken()!)).data;
      setEditUser({ ...updatedUser, password: editUser.password });
      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setEditUserStatus({ message: `Update user ${newUser.email} password successfully`, type: "success", position: 'password' })
    } catch (error) {
      setEditUserStatus({ type: "error", message: `Error: ${error}`, position: 'password' })
    }
    setEditingUser({ ...editingUser, password: false });
  }

  const handleEditUserDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    setEditUserStatus({ type: null });
    setEditingUser({ ...editingUser, delete: true });
    try {
      await deleteUser({ email: editUser.email, name: editUser.name }, getAccessToken()!);

      const fetchUsers = await getUsers(page * limit, limit);
      setUsers(fetchUsers.data.content);
      setEditUser(undefined);
    } catch (error) {
    }
    setEditingUser({ ...editingUser, delete: false });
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

      try {
        const fetchUser = await getUsers(page * limit, limit);
        setUsers(fetchUser.data.content);
        setPageToView(page);
      } catch (error) {
        setUsers([])
      }
    })()
  }, [page, limit])

  if (user && !role.administrator(user.roleBitmask)) {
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
        <h1 className="text-3xl font-bold text-foreground mb-8">Manager Users</h1>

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
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">User List</h2>
              {users.map((u) => (
                <div key={u._id} className="bg-card rounded-lg border border-border overflow-hidden mt-2">
                  <div
                    className="p-4 flex justify-between items-center cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => handleDropDownUser(u)}
                  >
                    <span className="font-medium text-foreground">{u.email}</span>
                    {(editUser && editUser._id === u._id) ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>

                  {/* Dropdown Content */}
                  {editUser && editUser._id === u._id &&
                    <div className="p-4 border-t border-border bg-muted/10">

                      {/* Name */}
                      <div className="mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                          <div className="flex-1">
                            <label className="font-semibold text-foreground mb-2 flex items-center gap-2">Name</label>
                            <input
                              type="text"
                              value={editUser.name}
                              onChange={(e) => setEditUser({ ...editUser, name: e.target.value })}
                              className="w-full px-4 h-10 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                              required
                            />
                          </div>
                          <Button
                            onClick={handleEditUserName}
                            className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 h-10 shadow-none font-medium"
                            disabled={editingUser.name}
                          >
                            Save
                          </Button>
                        </div>
                        {editUserStatus.type && editUserStatus.position == 'name' &&
                          <p className={`mt-2 text-xs font-medium animate-in fade-in duration-300 ${editUserStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                            {editUserStatus.message}
                          </p>
                        }
                      </div>

                      {/* Role */}
                      <div className="mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                          <div className="flex-1">
                            <label className="font-semibold text-foreground flex items-center gap-2">Role</label>
                            <div className="flex flex-col">
                              {/* Administrator Role */}
                              <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
                                <span className="text-sm font-medium text-foreground">Administrator</span>
                                <div className="flex items-center justify-between w-50 shrink-0">
                                  <span className={`text-sm font-bold ${role.administrator(u.roleBitmask) ? "text-green-600" : "text-destructive"}`}>
                                    {role.administrator(u.roleBitmask) ? "True" : "False"}
                                  </span>
                                  <Button
                                    onClick={(e) => handleEditUserRole(e, (u.roleBitmask ^ (2 ** Role.administrator)))}
                                    className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 shadow-none font-medium"
                                    disabled={editingUser.role}
                                  >
                                    {role.administrator(u.roleBitmask) ? "Unset Role" : "Set Role"}
                                  </Button>
                                </div>
                              </div>

                              {/* Product Manager Role */}
                              <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
                                <span className="text-sm font-medium text-foreground">Product Manager</span>
                                <div className="flex items-center justify-between w-50 shrink-0">
                                  <span className={`text-sm font-bold ${role.productManager(u.roleBitmask) ? "text-green-600" : "text-destructive"}`}>
                                    {role.productManager(u.roleBitmask) ? "True" : "False"}
                                  </span>
                                  <Button
                                    onClick={(e) => handleEditUserRole(e, (u.roleBitmask ^ (2 ** Role.productManager)))}
                                    className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 shadow-none font-medium"
                                    disabled={editingUser.role}
                                  >
                                    {role.productManager(u.roleBitmask) ? "Unset Role" : "Set Role"}
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                        {editUserStatus.type && editUserStatus.position == 'role' &&
                          <p className={`text-xs font-medium animate-in fade-in duration-300 ${editUserStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                            {editUserStatus.message}
                          </p>
                        }
                      </div>

                      {/* Block */}
                      {!role.administrator(u.roleBitmask) &&
                        <div className="mb-6">
                          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                            <div className="flex-1">
                              <label className="font-semibold text-foreground mb-2 flex items-center gap-2">Blocked</label>
                              <div className="rounded-lg text-sm font-medium">
                                <p className={`${(u.blocked) ? 'text-red-600' : 'text-green-600'}`}>{(u.blocked) ? "True" : "False"}</p>
                              </div>
                            </div>
                            <Button
                              onClick={(e) => handleEditUserBlock(e, !u.blocked)}
                              className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 shadow-none font-medium"
                              disabled={editingUser.block}
                            >
                              {u.blocked ? "Unblock" : "Block"}
                            </Button>
                          </div>
                          {editUserStatus.type && editUserStatus.position == 'block' &&
                            <p className={`mt-2 text-xs font-medium animate-in fade-in duration-300 ${editUserStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                              {editUserStatus.message}
                            </p>
                          }
                        </div>
                      }

                      {/* Password */}
                      <div className="mb-6">
                        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                          <div className="flex-1">
                            <label className="font-semibold text-foreground mb-2 flex items-center gap-2">Set Password</label>
                            <div className="relative">
                              <input
                                type={showPassword ? "text" : "password"}
                                value={editUser.password}
                                onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
                                className="w-full px-4 h-10 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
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
                          <Button
                            onClick={handleEditUserPassword}
                            className="bg-white text-black border border-black hover:bg-black hover:text-white transition-all duration-300 h-10 shadow-none font-medium"
                            disabled={editingUser.password}
                          >
                            Reset
                          </Button>
                        </div>
                        {editUserStatus.type && editUserStatus.position == 'password' &&
                          <p className={`mt-2 text-xs font-medium animate-in fade-in duration-300 ${editUserStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                            {editUserStatus.message}
                          </p>
                        }
                      </div>

                      {/* Delete */}
                      <div className="mb-6 flex-1 sm:flex-row sm:items-end gap-4">
                        <label className="font-semibold text-foreground mb-2 flex items-center gap-2">Delete User</label>
                        <Button
                          onClick={handleEditUserDelete}
                          className="h-10 bg-primary text-primary-foreground hover:bg-primary/69"
                          disabled={editingUser.delete}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  }
                </div>
              ))}
              {/* Pagination controls */}
              <Pagination className="mt-6">
                <PaginationContent className="flex w-full items-center justify-between">
                  {/* Previous */}
                  <PaginationItem className="flex-1 flex justify-start">
                    <PaginationPrevious
                      href="#"
                      onClick={(e) => {
                        e.preventDefault()
                        setPage(Math.max(page - 1, 0))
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
                        if (!false) setPage(page + 1)
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>

            {/* Create New User */}
            <div className="bg-card rounded-lg p-8 border border-border">
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                <UserPlus size={20} /> Create New User
              </h2>
              <div className="flex grid-cols-1 md:grid-cols-3 gap-6">
                <Input
                  placeholder="Email"
                  type="email"
                  value={newUser.email}
                  onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                <Input
                  placeholder="Name"
                  value={newUser.name}
                  onChange={e => setNewUser({ ...newUser, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Button
                  className="bg-primary hover:bg-primary/69 text-primary-foreground mt-6"
                  onClick={handleCreateNewUser}
                  disabled={newUserCreating}
                >
                  {newUserCreating ? "Creating User..." : "Create User"}
                </Button>
                {newUserStatus.type &&
                  <div className="pt-2">
                    <p className={`text-xs font-medium animate-in fade-in duration-300 ${newUserStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                      {newUserStatus.message}
                    </p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      </main >

      <Footer />
    </div >
  )
}
