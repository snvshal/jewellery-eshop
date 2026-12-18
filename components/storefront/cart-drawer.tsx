"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { useStorefrontConfig } from "@/components/storefront/storefront-config-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { formatCurrency, formatWeight } from "@/lib/utils";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    hasQuoteOnlyItems,
    cartDrawerOpen,
    closeCartDrawer,
    updateCartQuantity,
    removeFromCart,
  } = useShop();
  const { currencySymbol } = useStorefrontConfig();

  const totalNetWeight = cart.reduce(
    (sum, item) =>
      sum + Number.parseFloat(item.design.net_weight) * item.quantity,
    0
  );

  return (
    <Sheet
      open={cartDrawerOpen}
      onOpenChange={(open) => {
        if (!open) closeCartDrawer();
      }}
    >
      <SheetContent>
        <div className="px-6 py-5 border-b border-border bg-card pr-16">
          <SheetTitle>Shopping Bag</SheetTitle>
          <SheetDescription className="mt-0.5">
            {cartCount} {cartCount === 1 ? "piece" : "pieces"} ·{" "}
            {totalNetWeight.toFixed(3)} g total net gold
          </SheetDescription>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="py-20 text-center space-y-4">
              <ShoppingBag className="h-10 w-10 text-gold mx-auto stroke-[1.3]" />
              <p className="font-serif text-2xl text-foreground">
                Your bag is empty
              </p>
              <p className="text-xs text-muted-foreground">
                Explore hallmarked 22 KT gold jewellery and bespoke designs.
              </p>
              <Button asChild onClick={closeCartDrawer}>
                <Link href="/products">Browse Catalogue</Link>
              </Button>
            </div>
          ) : (
            cart.map(({ design, quantity }) => (
              <div
                key={design.id}
                className="flex gap-4 border border-border bg-card p-4"
              >
                <Link
                  href={`/products/${design.slug}`}
                  onClick={closeCartDrawer}
                  className="relative h-20 w-20 shrink-0 border border-border bg-surface overflow-hidden"
                >
                  <Image
                    src={design.photo}
                    alt={design.item_name}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </Link>
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-muted-foreground">
                        {design.design_no}
                      </p>
                      <Link
                        href={`/products/${design.slug}`}
                        onClick={closeCartDrawer}
                        className="font-serif text-lg text-foreground hover:text-gold-deep block truncate"
                      >
                        {design.item_name}
                      </Link>
                      <p className="text-[11px] text-muted-foreground">
                        Net {formatWeight(design.net_weight)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(design.id)}
                      aria-label="Remove"
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center border border-input h-7">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(design.id, quantity - 1)
                        }
                        className="w-7 h-full text-xs hover:bg-surface cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-7 text-center text-[11px] font-mono">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(design.id, quantity + 1)
                        }
                        className="w-7 h-full text-xs hover:bg-surface cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                    <span className="text-xs font-medium text-foreground">
                      {design.sale_rate_number !== null
                        ? formatCurrency(
                            design.sale_rate_number * quantity,
                            currencySymbol
                          )
                        : "Price on Request"}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 ? (
          <div className="border-t border-border bg-card p-6 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">
                  {cartSubtotal > 0
                    ? formatCurrency(cartSubtotal, currencySymbol)
                    : "Custom Quote"}
                </span>
              </div>
              <Separator />
              {hasQuoteOnlyItems ? (
                <p className="text-[11px] text-gold-deep">
                  Includes quote-only design(s) priced on consultation.
                </p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button asChild variant="outline" onClick={closeCartDrawer}>
                <Link href="/cart">Full Bag</Link>
              </Button>
              <Button asChild onClick={closeCartDrawer}>
                <Link href="/checkout">
                  Checkout <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
