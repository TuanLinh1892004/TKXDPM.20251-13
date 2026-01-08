import { useMounted } from "@/hooks/use-mounted";
import { clearAccessToken, UserResponse } from "@/types";
import { User } from "lucide-react";
import Link from "next/link"
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { role } from "@/types";
import { useEffect, useState } from "react";

type AccountSidebarProps = {
  user?: UserResponse;
  onSetUser: (user: UserResponse | undefined) => void
}

export default function AccountSidebar({ user, onSetUser }: AccountSidebarProps) {
  const pathname = usePathname();
  const mounted = useMounted();
  const defaultStyle = `px-6 py-4 border-b border-border hover:bg-muted flex items-center gap-2`;
  const selectedStyle = `px-6 py-4 bg-primary text-primary-foreground font-semibold flex items-center gap-2`;
  const [sidebarElements, setSidebarElements] = useState<{ label: string, href: string }[]>([])
  const router = useRouter()

  const getLinkClassName = (href: string) => {
    if (!mounted) return defaultStyle;
    const isActive = pathname === href;
    return isActive ? selectedStyle : defaultStyle
  };

  const handleLogout = () => {
    onSetUser?.(undefined)
    clearAccessToken();
    router.push("/");
  }

  useEffect(() => {
    const elements: { label: string, href: string }[] = [];
    elements.push({ label: "Account Info", href: "/account" })
    if (user && role.administrator(user.roleBitmask)) elements.push({ label: "Manage Users", href: "/manage-users" })
    if (user && role.productManager(user.roleBitmask) && (role.administrator(user.roleBitmask) || !user.blocked)) elements.push({ label: "Manage Products", href: "/manage-products" })
    if (user && role.productManager(user.roleBitmask) && (role.administrator(user.roleBitmask) || !user.blocked)) elements.push({ label: "Manage Orders", href: "/manage-orders" })

    setSidebarElements(elements);
  }, [])

  return (
    <div className="lg:col-span-1">
      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <nav className="flex flex-col">
          {
            sidebarElements.map((element) => (
              <Link key={element.href} href={element.href} className={getLinkClassName(element.href)}>
                <span>{element.label}</span>
              </Link>
            ))
          }

          <button
            onClick={handleLogout}
            className="px-6 py-4 hover:bg-muted flex items-center gap-2 text-destructive font-semibold"
          >
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </div>
  );
}