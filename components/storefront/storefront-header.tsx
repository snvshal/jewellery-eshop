"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type { Company } from "@/lib/types";
import { useShop } from "@/components/providers/shop-provider";
import { BrandMark } from "@/components/storefront/atelier-ornaments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/products", label: "All Jewellery" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "Heritage" },
  { href: "/contact", label: "Concierge" },
];

export function StorefrontHeader({ company }: { company: Company }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistCount, hydrated, openCartDrawer } = useShop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileOpen(false);
        router.push("/search");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    setMobileOpen(false);
    if (trimmed) {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/search");
    }
  }

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-background/95 backdrop-blur-md border-b border-border">
        {/* Announcement Bar */}
        <div className="bg-primary text-primary-foreground text-[11px] tracking-[0.18em] uppercase py-2 px-4 text-center">
          <span className="text-gold-soft mr-2">✦</span>
          {company.announcement_text}
        </div>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            {/* Left: Mobile menu + Left-Aligned Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle navigation"
                className="lg:hidden p-1.5 -ml-1.5 text-primary hover:text-gold transition-colors cursor-pointer"
              >
                {mobileOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>

              <Link href="/" className="flex items-center gap-2.5 text-left group">
                <BrandMark
                  logoUrl={company.company_logo}
                  name={company.company_name}
                  crestClassName="transition-transform duration-300 group-hover:rotate-45"
                />
                <span className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase text-primary group-hover:text-gold-deep transition-colors leading-none">
                  {company.company_name}
                </span>
              </Link>
            </div>

            {/* Center Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "gold-underline text-xs uppercase tracking-[0.16em] transition-colors",
                    pathname.startsWith(link.href)
                      ? "text-primary font-semibold"
                      : "text-muted-foreground hover:text-primary"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3 sm:gap-5 shrink-0">
              <Link
                href="/search"
                aria-label="Search designs (Ctrl+K)"
                title="Search (Ctrl+K)"
                className={cn(
                  "p-1.5 transition-colors",
                  pathname.startsWith("/search")
                    ? "text-gold-deep"
                    : "text-primary hover:text-gold-deep"
                )}
              >
                <Search className="h-[18px] w-[18px] stroke-[1.6]" />
              </Link>

              <Link
                href="/account"
                aria-label="Customer account"
                className="hidden sm:inline-flex p-1.5 text-primary hover:text-gold-deep transition-colors"
              >
                <User className="h-[18px] w-[18px] stroke-[1.6]" />
              </Link>

              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="relative p-1.5 text-primary hover:text-gold-deep transition-colors"
              >
                <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
                {hydrated && wishlistCount > 0 ? (
                  <span className="absolute -top-0.5 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-medium text-gold-foreground">
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>

              <button
                type="button"
                onClick={openCartDrawer}
                aria-label="Open shopping bag"
                className="relative p-1.5 text-primary hover:text-gold-deep transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
                {hydrated && cartCount > 0 ? (
                  <span className="absolute -top-0.5 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground">
                    {cartCount}
                  </span>
                ) : null}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Page Mobile Menu Overlay (sibling of <header> so backdrop-blur does not clip fixed height) */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-50 lg:hidden flex flex-col bg-background text-foreground"
        >
          <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-border">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2.5 text-left"
            >
              <BrandMark
                logoUrl={company.company_logo}
                name={company.company_name}
              />
              <span className="font-serif text-lg tracking-[0.14em] uppercase text-primary leading-none">
                {company.company_name}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="p-2 -mr-2 text-primary hover:text-gold-deep transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search jewellery, design no..."
                  className="h-11 pl-9"
                />
              </div>
              <Button
                type="submit"
                size="default"
                className="h-11 px-5 text-xs uppercase tracking-wider"
              >
                Search
              </Button>
            </form>

            <nav className="flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground mb-2">
                Explore Collections
              </p>
              {NAV_LINKS.map((link) => {
                const active = pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center justify-between py-3.5 border-b border-border/60 text-base font-serif tracking-wide transition-colors",
                      active
                        ? "text-primary font-semibold"
                        : "text-foreground hover:text-primary"
                    )}
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-4 w-4 text-gold" />
                  </Link>
                );
              })}
            </nav>

            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground mb-2">
                Client Services
              </p>
              <Link
                href="/wishlist"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3 border-b border-border/60 text-sm uppercase tracking-[0.14em] text-foreground hover:text-primary transition-colors"
              >
                <span>Wishlist</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {hydrated ? wishlistCount : 0}
                </span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3 border-b border-border/60 text-sm uppercase tracking-[0.14em] text-foreground hover:text-primary transition-colors"
              >
                <span>Shopping Bag</span>
                <span className="font-mono text-xs text-muted-foreground">
                  {hydrated ? cartCount : 0}
                </span>
              </Link>
              <Link
                href="/account"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-3 border-b border-border/60 text-sm uppercase tracking-[0.14em] text-foreground hover:text-primary transition-colors"
              >
                <span>My Account &amp; Orders</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </Link>
            </div>
          </div>

          <div className="shrink-0 border-t border-border bg-surface px-6 py-4 flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="truncate">{company.tagline}</span>
            <a
              href={`tel:+${company.country_phone_code}${company.company_contact_number}`}
              className="font-mono text-primary shrink-0 hover:underline"
            >
              +{company.country_phone_code} {company.company_contact_number}
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
