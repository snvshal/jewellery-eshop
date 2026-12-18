"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { CheckCircle2, LogOut, Package, User } from "lucide-react";
import { customerLogoutAction } from "@/lib/actions/storefront";
import type { CustomerProfile } from "@/lib/services/customers";
import { useShop } from "@/components/providers/shop-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Order } from "@/lib/types";

export function AccountView({
  email,
  profile,
  orders,
  currencySymbol,
}: {
  email: string;
  profile: CustomerProfile | null;
  orders: Order[];
  currencySymbol: string;
}) {
  const { wishlist, cartCount, hydrated } = useShop();

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
            Client Concierge
          </p>
          <h1 className="font-serif text-4xl font-normal text-foreground">
            {profile?.name ? `Welcome, ${profile.name}` : "Your Atelier Account"}
          </h1>
          <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <CheckCircle2 className="h-3.5 w-3.5 text-success-fg" />
            <span>Verified session: {email}</span>
          </div>
        </div>

        <form action={customerLogoutAction}>
          <Button type="submit" variant="outline" size="sm">
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </Button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Verified Order History */}
        <div className="lg:col-span-8 space-y-6">
          <div className="border border-border bg-card p-6 sm:p-8 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-gold" />
                <h2 className="font-serif text-2xl text-foreground">
                  Order &amp; Quote History
                </h2>
              </div>
              <Badge variant="outline">{orders.length} records</Badge>
            </div>
            <p className="text-sm text-muted-foreground text-pretty">
              Showing acquisitions and valuation requests verified under your
              signed-in email address.
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="border border-border bg-card p-10 text-center space-y-4">
              <p className="font-serif text-2xl text-foreground">
                No recorded orders yet
              </p>
              <p className="text-sm text-muted-foreground text-pretty">
                Explore our gold jewellery repertoire to place a direct
                acquisition or private quote request.
              </p>
              <Button asChild>
                <Link href="/products">Explore Catalogue</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-border bg-card p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-4">
                    <div>
                      <p className="font-mono text-sm font-medium text-foreground">
                        {order.order_number}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Placed {formatDate(order.created_at)} · {order.city},{" "}
                        {order.state}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="gold">{order.status}</Badge>
                      <Badge variant="outline">{order.payment_status}</Badge>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 border border-border bg-surface">
                          <Image
                            src={item.photo}
                            alt={item.item_name}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 text-sm">
                          <p className="text-foreground font-medium">
                            {item.item_name}{" "}
                            <span className="font-mono text-xs text-muted-foreground">
                              ({item.design_no})
                            </span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty {item.quantity} · Net {item.net_weight} g
                          </p>
                        </div>
                        <span className="text-sm font-medium text-foreground">
                          {item.is_quote_only
                            ? "Quote Requested"
                            : formatCurrency(
                                item.unit_price * item.quantity,
                                currencySymbol
                              )}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Account Summary Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <User className="h-5 w-5 text-gold" />
              <h3 className="font-serif text-xl text-foreground">
                Session Summary
              </h3>
            </div>
            <div className="space-y-2.5 text-sm border-t border-border/60 pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Saved Wishlist Pieces</span>
                <span className="font-mono font-medium">
                  {hydrated ? wishlist.length : 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Items in Shopping Bag</span>
                <span className="font-mono font-medium">
                  {hydrated ? cartCount : 0}
                </span>
              </div>
            </div>
            {profile?.address ? (
              <div className="border-t border-border/60 pt-4 text-xs text-muted-foreground space-y-1">
                <p className="uppercase tracking-wider text-[10px] text-foreground font-medium">
                  Saved Delivery Address
                </p>
                <p className="text-pretty">
                  {profile.address}, {profile.city}, {profile.state} –{" "}
                  {profile.pincode}
                </p>
                <p className="font-mono">{profile.phone}</p>
              </div>
            ) : null}
            <div className="pt-2 flex flex-col gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/wishlist">View Wishlist</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/cart">Open Shopping Bag</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
