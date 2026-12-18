"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ExternalLink,
  FolderTree,
  Gem,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plus,
  Settings,
  ShoppingCart,
  Sun,
  Users,
  X,
} from "lucide-react";
import { adminLogoutAction } from "@/lib/actions/admin";
import type { AdminSession } from "@/lib/auth";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Gem },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
];

export function AdminShell({
  session,
  initialColorMode = "light",
  children,
}: {
  session: AdminSession;
  initialColorMode?: "light" | "dark";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [colorMode, setColorMode] = useState<"light" | "dark">(
    initialColorMode
  );

  useEffect(() => {
    document.documentElement.dataset.adminColor = colorMode;
    return () => {
      delete document.documentElement.dataset.adminColor;
    };
  }, [colorMode]);

  function toggleColorMode() {
    const next = colorMode === "dark" ? "light" : "dark";
    setColorMode(next);
    document.cookie = `rl_admin_color_mode=${next}; path=/; max-age=31536000; samesite=lax`;
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-sidebar text-sidebar-foreground overflow-y-auto">
      <div>
        <div className="flex h-16 items-center justify-between px-6 border-b border-sidebar-border">
          <Link href="/admin/dashboard" className="flex flex-col">
            <span className="text-sm font-semibold tracking-wider uppercase text-sidebar-foreground">
              Raj Laxmi
            </span>
            <span className="text-[10px] font-medium tracking-widest uppercase text-primary">
              Admin Console
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-sidebar-foreground/70 hover:text-sidebar-foreground"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-sidebar-border space-y-3">
        <div className="px-2">
          <p className="text-xs font-medium text-sidebar-foreground truncate">
            {session.name}
          </p>
          <p className="text-[11px] text-muted-foreground truncate">
            {session.email}
          </p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md border border-sidebar-border bg-card/60 px-3 py-2 text-xs text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-accent-foreground transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Storefront
        </Link>
        <form action={adminLogoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 rounded-md px-3 py-2 text-xs text-sidebar-foreground/75 hover:bg-danger-bg hover:text-danger-fg transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div
      className={cn(
        "admin-theme min-h-screen flex bg-background text-foreground font-sans",
        colorMode === "dark" && "admin-dark"
      )}
    >
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-sidebar-border">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-64 h-full border-r border-sidebar-border">
            {navContent}
          </div>
        </div>
      ) : null}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-background/90 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md border border-border bg-card/70 text-foreground shrink-0 cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="sm:hidden text-xs font-semibold uppercase tracking-wider text-foreground truncate">
              Raj Laxmi Admin
            </span>
            <span className="hidden sm:inline text-xs font-medium uppercase tracking-wider text-muted-foreground truncate">
              Atelier Jewellery Operations
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                colorMode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              title={
                colorMode === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer shrink-0"
            >
              {colorMode === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            {pathname !== "/admin/products/new" ? (
              <Link
                href="/admin/products/new"
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 sm:px-3.5 py-2 text-xs font-medium text-primary-foreground hover:bg-primary-hover transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5 shrink-0" />
                New Product
              </Link>
            ) : null}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
