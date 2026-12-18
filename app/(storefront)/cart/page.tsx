"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { useStorefrontConfig } from "@/components/storefront/storefront-config-provider";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { calculateGstSummary } from "@/lib/pricing";
import { formatCurrency, formatWeight } from "@/lib/utils";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    hasQuoteOnlyItems,
    updateCartQuantity,
    removeFromCart,
    toggleWishlist,
    isInWishlist,
    hydrated,
  } = useShop();
  const { currencySymbol } = useStorefrontConfig();

  const totalNetWeight = cart.reduce(
    (sum, item) =>
      sum + Number.parseFloat(item.design.net_weight) * item.quantity,
    0
  );
  const {
    taxAmount: estimatedGst,
    totalAmount: estimatedTotal,
    gstRatePercent,
  } = calculateGstSummary(
    cart.map((item) => ({
      unitRate: item.design.sale_rate ?? item.design.sale_rate_number,
      quantity: item.quantity,
    }))
  );

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Loading shopping bag...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-2 border-b border-border pb-6">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Your Selection
        </p>
        <h1 className="font-serif text-4xl font-normal text-foreground">
          Shopping Bag
        </h1>
      </div>

      {cart.length === 0 ? (
        <div className="border border-border bg-card py-20 px-6 text-center space-y-5">
          <ShoppingBag className="h-10 w-10 text-gold mx-auto stroke-[1.3]" />
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-foreground">
              Your shopping bag is currently empty
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Explore our curated collection of 22 KT gold tops, bridal
              Mangalsutras, watches, and bracelets.
            </p>
          </div>
          <Button asChild size="lg" className="text-xs uppercase tracking-[0.18em]">
            <Link href="/products">
              Explore Jewellery <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-4">
            {cart.map(({ design, quantity }) => (
              <div
                key={design.id}
                className="flex flex-col sm:flex-row gap-5 border border-border bg-card p-5"
              >
                <Link
                  href={`/products/${design.slug}`}
                  className="relative h-32 w-full sm:w-28 shrink-0 bg-surface border border-border overflow-hidden"
                >
                  <Image
                    src={design.photo}
                    alt={design.item_name}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {design.design_no} · {design.item_group_name}
                      </p>
                      <Link href={`/products/${design.slug}`}>
                        <h3 className="font-serif text-2xl text-foreground hover:text-primary">
                          {design.item_name}
                        </h3>
                      </Link>
                      <p className="text-xs text-muted-foreground mt-1">
                        Net Gold Weight: {formatWeight(design.net_weight)}
                        {design.purity_name ? ` · ${design.purity_name}` : ""}
                      </p>
                      <p className="text-[11px] text-gold-deep mt-1">
                        {design.stock_qty > 0
                          ? `In Vault (${design.stock_qty} available)`
                          : "Made to Order (7–10 days dispatch)"}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-medium text-foreground">
                        {design.sale_rate_number !== null
                          ? formatCurrency(
                              design.sale_rate_number * quantity,
                              currencySymbol
                            )
                          : "Price on Request"}
                      </p>
                      {design.sale_rate_number !== null && quantity > 1 ? (
                        <p className="text-xs text-muted-foreground">
                          {formatCurrency(
                            design.sale_rate_number,
                            currencySymbol
                          )}{" "}
                          each
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
                    <div className="flex items-center border border-input h-9">
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(design.id, quantity - 1)
                        }
                        className="w-8 h-full text-sm hover:bg-surface cursor-pointer"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-mono">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCartQuantity(design.id, quantity + 1)
                        }
                        className="w-8 h-full text-sm hover:bg-surface cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isInWishlist(design.id)) {
                            toggleWishlist(design);
                          }
                          removeFromCart(design.id);
                        }}
                        className="text-xs text-muted-foreground hover:text-gold-deep inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Heart className="h-3.5 w-3.5" /> Save for Later
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(design.id)}
                        className="text-xs text-muted-foreground hover:text-destructive inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="lg:col-span-4 border border-border bg-card p-6 space-y-5">
            <h2 className="font-serif text-2xl text-foreground border-b border-border pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Net Gold Weight</span>
                <span className="font-mono text-foreground">
                  {totalNetWeight.toFixed(3)} g
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Priced Subtotal</span>
                <span className="font-medium text-foreground">
                  {cartSubtotal > 0
                    ? formatCurrency(cartSubtotal, currencySymbol)
                    : "Quote Pending"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Estimated GST ({gstRatePercent}%)
                </span>
                <span className="text-foreground">
                  {estimatedGst > 0
                    ? formatCurrency(estimatedGst, currencySymbol)
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Insured Vault Delivery</span>
                <span className="text-emerald-800">Complimentary</span>
              </div>
              <Separator />
              <div className="flex justify-between items-baseline">
                <span className="text-xs uppercase tracking-[0.16em] text-foreground font-medium">
                  Estimated Total
                </span>
                <span className="font-serif text-2xl text-foreground">
                  {estimatedTotal > 0
                    ? formatCurrency(estimatedTotal, currencySymbol)
                    : "Custom Quote"}
                </span>
              </div>
            </div>

            {hasQuoteOnlyItems ? (
              <p className="text-xs bg-surface border border-border p-3 text-muted-foreground leading-relaxed">
                Your bag includes bespoke designs marked{" "}
                <strong className="text-foreground">Price on Request</strong>.
                Completing checkout submits an official atelier valuation &amp;
                reservation request.
              </p>
            ) : null}

            <Button asChild className="w-full" size="lg">
              <Link href="/checkout">
                Proceed to Checkout <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
