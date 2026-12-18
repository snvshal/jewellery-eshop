"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Search } from "lucide-react";
import type { Order, OrderStatus, PaymentStatus } from "@/lib/types";
import { updateOrderStatusAction } from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";
import { formatCurrency, formatDate } from "@/lib/utils";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "crafting",
  "shipped",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "refunded"];

export function OrdersManager({ orders }: { orders: Order[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.order_number.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_email.toLowerCase().includes(q)
      );
    });
  }, [orders, query, statusFilter]);

  function handleUpdate(
    orderId: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus
  ) {
    startTransition(async () => {
      await updateOrderStatusAction(orderId, status, paymentStatus);
      router.refresh();
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, client name or email..."
            className="h-10 pl-9"
          />
        </div>

        <NativeSelect
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as "all" | OrderStatus)
          }
          className="text-xs uppercase tracking-wider"
        >
          <option value="all">All Statuses ({orders.length})</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </NativeSelect>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-12 text-center text-sm text-muted-foreground">
          No orders match your current filter.
        </div>
      ) : (
        filtered.map((order) => (
          <div
            key={order.id}
            className="rounded-lg border border-border bg-card p-6 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border/60 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-semibold text-foreground">
                    {order.order_number}
                  </span>
                  <Badge variant="gold">{order.status}</Badge>
                  <Badge
                    variant={
                      order.payment_status === "paid" ? "success" : "outline"
                    }
                  >
                    {order.payment_status}
                  </Badge>
                </div>
                <p className="text-xs text-foreground/80">
                  <strong>{order.customer_name}</strong> ·{" "}
                  {order.customer_email} · {order.customer_phone}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.shipping_address}, {order.city}, {order.state}{" "}
                  {order.pincode} · Placed {formatDate(order.created_at)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right mr-2">
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    Total
                  </p>
                  <p className="text-lg font-semibold text-foreground">
                    {order.total_amount > 0
                      ? formatCurrency(order.total_amount)
                      : "Quote Request"}
                  </p>
                </div>

                <NativeSelect
                  aria-label="Order status"
                  disabled={isPending}
                  value={order.status}
                  onChange={(e) =>
                    handleUpdate(
                      order.id,
                      e.target.value as OrderStatus,
                      order.payment_status
                    )
                  }
                  className="h-9 text-xs"
                >
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      Order: {s}
                    </option>
                  ))}
                </NativeSelect>

                <NativeSelect
                  aria-label="Payment status"
                  disabled={isPending}
                  value={order.payment_status}
                  onChange={(e) =>
                    handleUpdate(
                      order.id,
                      order.status,
                      e.target.value as PaymentStatus
                    )
                  }
                  className="h-9 text-xs"
                >
                  {PAYMENT_STATUSES.map((p) => (
                    <option key={p} value={p}>
                      Payment: {p}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-md border border-border p-3 bg-muted/40"
                >
                  <div className="relative h-12 w-12 rounded border border-border overflow-hidden shrink-0">
                    <Image
                      src={item.photo}
                      alt={item.item_name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 text-xs">
                    <p className="font-medium text-foreground truncate">
                      {item.item_name}
                    </p>
                    <p className="font-mono text-muted-foreground">
                      {item.design_no} · Qty {item.quantity} · {item.net_weight}
                      g
                    </p>
                    <p className="text-foreground/85 font-medium">
                      {item.is_quote_only
                        ? "Quote Requested"
                        : formatCurrency(item.unit_price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {order.notes ? (
              <p className="text-xs text-warning-fg bg-warning-bg border border-warning-border rounded px-3 py-2">
                Note: {order.notes}
              </p>
            ) : null}
          </div>
        ))
      )}
    </div>
  );
}
