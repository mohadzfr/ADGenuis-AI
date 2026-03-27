"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Sparkles,
  Video,
  FolderOpen,
  Mic,
  CreditCard,
  Zap,
  User,
  Menu,
  X,
} from "lucide-react"
import { Button } from "@/components/ui/button"

const menuItems = [
  { icon: Sparkles, label: "Nouvelle Vidéo", href: "/" },
  { icon: FolderOpen, label: "Mes Vidéos", href: "/mes-videos" },
  { icon: Mic, label: "Voix Clonées", href: "/voix-clonees" },
  { icon: CreditCard, label: "Facturation", href: "/facturation" },
]

function NavItem({
  item,
  active,
  onClick,
}: {
  item: (typeof menuItems)[0]
  active: boolean
  onClick?: () => void
}) {
  return (
    <li>
      <Link
        href={item.href}
        onClick={onClick}
        className={cn(
          "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
          active
            ? "bg-sidebar-primary text-sidebar-primary-foreground"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
      >
        <item.icon className="size-4 shrink-0" />
        {item.label}
      </Link>
    </li>
  )
}

function BottomSection() {
  return (
    <div className="p-4 border-t border-sidebar-border space-y-4">
      <div className="bg-sidebar-accent rounded-lg p-3">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2 text-sidebar-foreground">
            <Zap className="size-4 text-primary" />
            <span className="text-sm font-medium">43 Crédits</span>
          </div>
          <span className="text-xs text-sidebar-foreground/50">43%</span>
        </div>
        <div className="h-1.5 bg-sidebar-border rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full" style={{ width: "43%" }} />
        </div>
      </div>
      <div className="flex items-center gap-3 px-2">
        <div className="size-8 rounded-full bg-sidebar-accent flex items-center justify-center">
          <User className="size-4 text-sidebar-foreground/70" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-sidebar-foreground truncate">Jean Dupont</p>
          <p className="text-xs text-sidebar-foreground/50 truncate">jean@boutique.com</p>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-sidebar border-b border-sidebar-border px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <Video className="size-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-sidebar-foreground">AdGenius AI</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-sidebar-foreground"
          >
            {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={cn(
          "lg:hidden fixed top-14 left-0 bottom-0 z-50 w-64 bg-sidebar border-r border-sidebar-border flex flex-col transform transition-transform duration-300",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <NavItem
                key={item.href}
                item={item}
                active={pathname === item.href}
                onClick={() => setMobileOpen(false)}
              />
            ))}
          </ul>
        </nav>
        <BottomSection />
      </aside>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-sidebar border-r border-sidebar-border flex-col min-h-screen shrink-0">
        <div className="p-6 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <Video className="size-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-sidebar-foreground">AdGenius AI</span>
          </div>
        </div>
        <nav className="flex-1 p-4">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <NavItem key={item.href} item={item} active={pathname === item.href} />
            ))}
          </ul>
        </nav>
        <BottomSection />
      </aside>
    </>
  )
}
