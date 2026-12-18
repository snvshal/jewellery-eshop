"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Lock, ShieldCheck } from "lucide-react";
import { z } from "zod";
import { checkoutSchema } from "@/lib/validations";
import {
  customerLogoutAction,
  placeOrderAction,
} from "@/lib/actions/storefront";
import type { CustomerProfile } from "@/lib/services/customers";
import { useShop } from "@/components/providers/shop-provider";
import { useStorefrontConfig } from "@/components/storefront/storefront-config-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { calculateGstSummary } from "@/lib/pricing";
import { formatCurrency, formatWeight } from "@/lib/utils";
import type { Order } from "@/lib/types";

type CheckoutValues = z.infer<typeof checkoutSchema>;

export function CheckoutForm({
  verifiedEmail,
  initialProfile,
}: {
  verifiedEmail: string;
  initialProfile: CustomerProfile | null;
}) {
  const { cart, cartSubtotal, hasQuoteOnlyItems, clearCart, hydrated } =
    useShop();
  const { currencySymbol } = useStorefrontConfig();
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customer_name: initialProfile?.name ?? "",
      customer_email: verifiedEmail,
      customer_phone: initialProfile?.phone ?? "",
      shipping_address: initialProfile?.address ?? "",
      city: initialProfile?.city ?? "",
      state: initialProfile?.state ?? "",
      pincode: initialProfile?.pincode ?? "",
      payment_method: hasQuoteOnlyItems ? "atelier_quote" : "bank_transfer",
    },
  });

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

  function onSubmit(values: CheckoutValues) {
    setServerError(null);
    startTransition(async () => {
      const res = await placeOrderAction({
        ...values,
        customer_email: verifiedEmail,
        items: cart.map((c) => ({
          design_id: c.design.id,
          quantity: c.quantity,
        })),
      });
      if (!res.ok || !res.data) {
        setServerError(res.message);
        return;
      }
      setPlacedOrder(res.data);
      clearCart();
    });
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Preparing checkout...
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16">
        <div className="border border-border bg-card p-8 sm:p-12 space-y-8 text-center">
          <CheckCircle2 className="h-12 w-12 text-success-fg mx-auto" />
          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
              Order Recorded
            </p>
            <h1 className="font-serif text-4xl text-foreground">
              Thank You, {placedOrder.customer_name}
            </h1>
            <p className="text-sm text-muted-foreground text-pretty">
              Your reference number is{" "}
              <strong className="font-mono text-foreground">
                {placedOrder.order_number}
              </strong>
              . Our Surat concierge will confirm purity valuation &amp; insured
              dispatch details to {placedOrder.customer_email}.
            </p>
          </div>

          <div className="border-y border-border py-6 text-left space-y-3">
            {placedOrder.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between text-sm"
              >
                <div>
                  <span className="font-medium text-foreground">
                    {item.item_name}
                  </span>{" "}
                  <span className="font-mono text-xs text-muted-foreground">
                    ({item.design_no}) × {item.quantity}
                  </span>
                </div>
                <span className="font-mono text-foreground">
                  {item.is_quote_only
                    ? "Quote Requested"
                    : formatCurrency(
                        item.unit_price * item.quantity,
                        currencySymbol
                      )}
                </span>
              </div>
            ))}
            {placedOrder.total_amount > 0 ? (
              <div className="pt-3 border-t border-border/60 flex justify-between font-medium text-foreground">
                <span>Total (incl. 3% GST)</span>
                <span>
                  {formatCurrency(placedOrder.total_amount, currencySymbol)}
                </span>
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Button asChild>
              <Link href="/account">View in My Account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/products">Continue Browsing</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-5">
        <h1 className="font-serif text-3xl text-foreground">
          Your bag is empty
        </h1>
        <Button asChild>
          <Link href="/products">Explore Catalogue</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
            Insured Acquisition
          </p>
          <h1 className="font-serif text-4xl font-normal text-foreground">
            Checkout
          </h1>
        </div>
        <form action={customerLogoutAction} className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Signed in as {verifiedEmail}</span>
          <button
            type="submit"
            className="text-primary hover:underline cursor-pointer"
          >
            Switch account
          </button>
        </form>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
      >
        <div className="lg:col-span-7 border border-border bg-card p-6 sm:p-8 space-y-6">
          <h2 className="font-serif text-2xl text-foreground">
            Client &amp; Delivery Details
          </h2>

          {serverError ? (
            <div className="border border-danger-border bg-danger-bg p-3 text-xs text-danger-fg">
              {serverError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="customer_name">Full Name</Label>
              <Input
                id="customer_name"
                placeholder="Aarohi Mehta"
                {...register("customer_name")}
              />
              {errors.customer_name ? (
                <p className="text-xs text-destructive">
                  {errors.customer_name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customer_email">Verified Email</Label>
              <Input
                id="customer_email"
                type="email"
                readOnly
                className="bg-surface text-muted-foreground"
                {...register("customer_email")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customer_phone">Mobile Number</Label>
              <Input
                id="customer_phone"
                placeholder="+91 98250 11223"
                {...register("customer_phone")}
              />
              {errors.customer_phone ? (
                <p className="text-xs text-destructive">
                  {errors.customer_phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="shipping_address">Delivery Address</Label>
              <Input
                id="shipping_address"
                placeholder="Flat / Bungalow, Street, Landmark"
                {...register("shipping_address")}
              />
              {errors.shipping_address ? (
                <p className="text-xs text-destructive">
                  {errors.shipping_address.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="city">City</Label>
              <Input id="city" placeholder="Surat" {...register("city")} />
              {errors.city ? (
                <p className="text-xs text-destructive">{errors.city.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="state">State</Label>
              <Input id="state" placeholder="Gujarat" {...register("state")} />
              {errors.state ? (
                <p className="text-xs text-destructive">{errors.state.message}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pincode">PIN Code</Label>
              <Input
                id="pincode"
                placeholder="395007"
                {...register("pincode")}
              />
              {errors.pincode ? (
                <p className="text-xs text-destructive">
                  {errors.pincode.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payment_method">Settlement Preference</Label>
              <NativeSelect
                id="payment_method"
                {...register("payment_method")}
                className="h-11"
              >
                <option value="bank_transfer">RTGS / NEFT Bank Transfer</option>
                <option value="upi_rtgs">Verified UPI Settlement</option>
                <option value="atelier_pickup">
                  Surat Atelier Pickup &amp; Pay
                </option>
                <option value="atelier_quote">
                  Private Rate Lock &amp; Quote Request
                </option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="notes">Sizing / Engraving Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Ring size, bracelet wrist length, or gift instructions..."
                {...register("notes")}
              />
            </div>
          </div>
        </div>

        {/* Order Review */}
        <div className="lg:col-span-5 border border-border bg-card p-6 sm:p-8 space-y-6">
          <h2 className="font-serif text-2xl text-foreground">
            Order Review
          </h2>

          <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
            {cart.map(({ design, quantity }) => (
              <div
                key={design.id}
                className="flex items-center gap-3 pb-3 border-b border-border/60"
              >
                <div className="relative h-14 w-14 shrink-0 border border-border bg-surface">
                  <Image
                    src={design.photo}
                    alt={design.item_name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {design.item_name}
                  </p>
                  <p className="text-[11px] font-mono text-muted-foreground">
                    {design.design_no} · {formatWeight(design.net_weight)} ×{" "}
                    {quantity}
                  </p>
                </div>
                <span className="text-sm font-medium text-foreground">
                  {design.sale_rate_number !== null
                    ? formatCurrency(
                        design.sale_rate_number * quantity,
                        currencySymbol
                      )
                    : "Quote"}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Priced Subtotal</span>
              <span>
                {cartSubtotal > 0
                  ? formatCurrency(cartSubtotal, currencySymbol)
                  : "Quote Pending"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">GST ({gstRatePercent}%)</span>
              <span>
                {estimatedGst > 0
                  ? formatCurrency(estimatedGst, currencySymbol)
                  : "—"}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between pt-1 items-baseline">
              <span className="text-xs uppercase tracking-[0.16em] font-medium">
                Total
              </span>
              <span className="font-serif text-2xl">
                {estimatedTotal > 0
                  ? formatCurrency(estimatedTotal, currencySymbol)
                  : "Custom Quote"}
              </span>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={isPending}>
            <Lock className="h-4 w-4" />
            {isPending ? "Recording Order..." : "Confirm Atelier Order"}
          </Button>

          <p className="text-[11px] text-muted-foreground flex items-center gap-2 text-pretty">
            <ShieldCheck className="h-4 w-4 text-gold shrink-0" />
            Recorded directly in our Raj Laxmi Atelier order ledger with immediate
            inventory reservation.
          </p>
        </div>
      </form>
    </div>
  );
}
