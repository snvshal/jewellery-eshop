"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import type { Design } from "@/lib/types";
import { formatCurrency, formatWeight, cn } from "@/lib/utils";
import { useShop } from "@/components/providers/shop-provider";
import { useStorefrontConfig } from "@/components/storefront/storefront-config-provider";

export function ProductCard({
  design,
  currencySymbol,
}: {
  design: Design;
  currencySymbol?: string;
}) {
  const { addToCart, toggleWishlist, isInWishlist, openQuickView, hydrated } =
    useShop();
  const config = useStorefrontConfig();
  const symbol = currencySymbol || config.currencySymbol;
  const wished = hydrated && isInWishlist(design.id);
  const outOfStock = design.stock_qty <= 0;
  const hoverPhoto = design.extra_photos.find((url) => url !== design.photo);

  return (
    <article className="group flex flex-col bg-card border border-border transition-all duration-300 hover:border-gold hover:shadow-[0_14px_34px_-12px_rgba(19,42,34,0.14)]">
      {/* Image Frame */}
      <div className="relative aspect-[5/4] w-full overflow-hidden studio-backdrop">
        <Link
          href={`/products/${design.slug}`}
          className="block h-full w-full relative"
        >
          <Image
            src={design.photo}
            alt={`${design.item_name} - ${design.design_no}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className={cn(
              "object-cover transition-all duration-700 ease-out group-hover:scale-105",
              hoverPhoto && "group-hover:opacity-0"
            )}
          />
          {hoverPhoto ? (
            <Image
              src={hoverPhoto}
              alt={`${design.item_name} alternate view`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:opacity-100 group-hover:scale-105"
            />
          ) : null}
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5 pointer-events-none">
          {design.purity_name ? (
            <span className="bg-background/95 backdrop-blur-sm border border-border px-2.5 py-0.5 text-[10px] font-mono font-medium uppercase tracking-[0.14em] text-gold-deep">
              {design.purity_name}
            </span>
          ) : null}
          {outOfStock ? (
            <span className="bg-primary/95 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.16em] text-primary-foreground">
              Made to Order
            </span>
          ) : null}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(design)}
          aria-label={wished ? "Remove from wishlist" : "Save to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center border transition-all cursor-pointer",
            wished
              ? "bg-primary border-primary text-gold-soft"
              : "bg-card/90 border-border text-primary hover:bg-primary hover:text-primary-foreground"
          )}
        >
          <Heart className={cn("h-3.5 w-3.5", wished && "fill-current")} />
        </button>

        {/* Quick Actions Overlay */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-100 lg:opacity-0 lg:translate-y-2 transition-all duration-300 lg:group-hover:opacity-100 lg:group-hover:translate-y-0">
          <button
            type="button"
            onClick={() => openQuickView(design)}
            className="flex-1 h-8 bg-card/95 backdrop-blur-sm border border-border text-[10px] uppercase tracking-[0.14em] text-foreground hover:bg-background inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            Quick View
          </button>
          <button
            type="button"
            onClick={() => addToCart(design, 1)}
            className="flex-1 h-8 bg-primary text-[10px] uppercase tracking-[0.14em] text-primary-foreground hover:bg-gold-deep transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {design.sale_rate_number !== null ? "Add to Bag" : "Request Quote"}
          </button>
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between p-4 space-y-2.5">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] uppercase tracking-[0.16em] text-gold-deep font-medium truncate">
              {design.category_name || design.item_group_name}
            </span>
            <span className="font-mono text-[11px] text-muted-foreground shrink-0">
              {design.design_no}
            </span>
          </div>
          <Link href={`/products/${design.slug}`} className="block">
            <h3 className="font-serif text-lg leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-1">
              {design.item_name}
            </h3>
          </Link>
        </div>

        <div className="pt-2 border-t border-border/60 flex items-end justify-between gap-2">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Net Wt · {formatWeight(design.net_weight)}
            </p>
            <p className="text-sm font-medium text-foreground mt-0.5">
              {design.sale_rate_number !== null
                ? formatCurrency(design.sale_rate_number, symbol)
                : "Price on Request"}
            </p>
          </div>
          <Link
            href={`/products/${design.slug}`}
            className="gold-underline text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary shrink-0"
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
