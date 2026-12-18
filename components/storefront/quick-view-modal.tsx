"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingBag, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useShop } from "@/components/providers/shop-provider";
import { useStorefrontConfig } from "@/components/storefront/storefront-config-provider";
import { formatCurrency, formatWeight, cn } from "@/lib/utils";

export function QuickViewModal() {
  const {
    quickViewDesign,
    closeQuickView,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useShop();
  const { currencySymbol } = useStorefrontConfig();
  const [selectedImage, setSelectedImage] = useState<{
    designId: string;
    src: string;
  } | null>(null);

  if (!quickViewDesign) return null;

  const images = Array.from(
    new Set([quickViewDesign.photo, ...(quickViewDesign.extra_photos || [])])
  );
  const currentImg =
    selectedImage?.designId === quickViewDesign.id
      ? selectedImage.src
      : quickViewDesign.photo;
  const wished = isInWishlist(quickViewDesign.id);

  return (
    <Dialog
      open={Boolean(quickViewDesign)}
      onOpenChange={(open) => {
        if (!open) closeQuickView();
      }}
    >
      <DialogContent className="max-w-4xl">
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Gallery */}
          <div className="bg-surface p-6 flex flex-col gap-3">
            <div className="relative aspect-square w-full overflow-hidden bg-card border border-border">
              <Image
                src={currentImg}
                alt={quickViewDesign.item_name}
                fill
                sizes="(max-width: 768px) 100vw, 420px"
                className="object-cover"
              />
            </div>
            {images.length > 1 ? (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.slice(0, 6).map((img) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() =>
                      setSelectedImage({
                        designId: quickViewDesign.id,
                        src: img,
                      })
                    }
                    className={cn(
                      "relative h-14 w-14 shrink-0 border overflow-hidden cursor-pointer",
                      currentImg === img
                        ? "border-primary"
                        : "border-border opacity-75 hover:opacity-100"
                    )}
                  >
                    <Image
                      src={img}
                      alt={quickViewDesign.design_no}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          {/* Info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="gold">
                  {quickViewDesign.category_name ||
                    quickViewDesign.item_group_name}
                </Badge>
                {quickViewDesign.purity_name ? (
                  <Badge variant="outline">
                    {quickViewDesign.purity_name}
                    {quickViewDesign.purity ? ` (${quickViewDesign.purity}%)` : ""}
                  </Badge>
                ) : null}
              </div>

              <div>
                <p className="font-mono text-xs text-muted-foreground">
                  Design No. {quickViewDesign.design_no}
                </p>
                <DialogTitle className="mt-1 text-3xl">
                  {quickViewDesign.item_name}
                </DialogTitle>
                <DialogDescription className="mt-2 leading-relaxed text-pretty">
                  {quickViewDesign.description ||
                    "Crafted in our Surat atelier with certified gold purity and meticulous hand finishing."}
                </DialogDescription>
              </div>

              <div className="py-3 border-y border-border flex items-baseline justify-between">
                <span className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                  Atelier Valuation
                </span>
                <span className="font-serif text-2xl text-foreground">
                  {quickViewDesign.sale_rate_number !== null
                    ? formatCurrency(
                        quickViewDesign.sale_rate_number,
                        currencySymbol
                      )
                    : "Price on Request"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-card border border-border p-3">
                  <span className="text-muted-foreground block uppercase tracking-wider text-[10px]">
                    Gross Weight
                  </span>
                  <span className="font-mono text-sm text-foreground mt-0.5 block">
                    {formatWeight(quickViewDesign.gross_weight)}
                  </span>
                </div>
                <div className="bg-card border border-border p-3">
                  <span className="text-muted-foreground block uppercase tracking-wider text-[10px]">
                    Net Gold Weight
                  </span>
                  <span className="font-mono text-sm text-foreground mt-0.5 block">
                    {formatWeight(quickViewDesign.net_weight)}
                  </span>
                </div>
                <div className="bg-card border border-border p-3">
                  <span className="text-muted-foreground block uppercase tracking-wider text-[10px]">
                    Less Weight
                  </span>
                  <span className="font-mono text-sm text-foreground mt-0.5 block">
                    {formatWeight(quickViewDesign.less_weight)}
                  </span>
                </div>
                <div className="bg-card border border-border p-3">
                  <span className="text-muted-foreground block uppercase tracking-wider text-[10px]">
                    Metal Tone
                  </span>
                  <span className="text-sm text-foreground mt-0.5 block">
                    {quickViewDesign.metal_type}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex gap-2.5">
                <Button
                  className="flex-1"
                  onClick={() => {
                    addToCart(quickViewDesign, 1);
                    closeQuickView();
                  }}
                >
                  <ShoppingBag className="h-4 w-4" />
                  {quickViewDesign.sale_rate_number !== null
                    ? "Add to Shopping Bag"
                    : "Add to Quote Bag"}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => toggleWishlist(quickViewDesign)}
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      wished && "fill-gold text-gold"
                    )}
                  />
                </Button>
              </div>
              <Button asChild variant="outline" size="sm" className="w-full h-10 text-xs uppercase tracking-[0.16em]">
                <Link
                  href={`/products/${quickViewDesign.slug}`}
                  onClick={closeQuickView}
                >
                  <Sparkles className="h-3.5 w-3.5 text-gold" />
                  View Full Specifications
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
