"use client";

import React, { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ContactMessage, Customer } from "@/lib/types";
import { updateMessageStatusAction } from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";

export function CustomersView({
  customers,
  messages,
}: {
  customers: Customer[];
  messages: ContactMessage[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleMsgStatus(
    id: string,
    status: "unread" | "read" | "replied"
  ) {
    startTransition(async () => {
      await updateMessageStatusAction(id, status);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      {/* Customers Table */}
      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Registered Clients ({customers.length})
          </h2>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead>Total Spent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.map((c) => (
              <TableRow key={c.id}>
                <TableCell>
                  <p className="font-medium text-foreground">{c.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Since {formatDate(c.created_at)}
                  </p>
                </TableCell>
                <TableCell className="text-xs">
                  <p className="text-foreground">{c.email}</p>
                  <p className="text-muted-foreground">{c.phone}</p>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {[c.city, c.state, c.pincode].filter(Boolean).join(", ") ||
                    "—"}
                </TableCell>
                <TableCell className="font-mono text-xs">
                  {c.order_count ?? 0}
                </TableCell>
                <TableCell className="font-medium text-xs text-foreground">
                  {c.total_spent ? formatCurrency(c.total_spent) : "Quote only"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Contact Inquiries */}
      <div className="rounded-lg border border-border bg-card">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">
            Concierge Inquiries ({messages.length})
          </h2>
        </div>
        {messages.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted-foreground">
            No inquiries received yet. Submit one from the /contact storefront
            page to see it appear here.
          </p>
        ) : (
          <div className="divide-y divide-border/60">
            {messages.map((m) => (
              <div
                key={m.id}
                className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span className="font-medium text-sm text-foreground">
                      {m.subject}
                    </span>
                    <Badge
                      variant={
                        m.status === "unread"
                          ? "warning"
                          : m.status === "replied"
                          ? "success"
                          : "outline"
                      }
                    >
                      {m.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {m.name} ({m.email}
                    {m.phone ? ` · ${m.phone}` : ""}) ·{" "}
                    {formatDate(m.created_at)}
                  </p>
                  <p className="text-sm text-foreground/85 pt-1">{m.message}</p>
                </div>

                <NativeSelect
                  aria-label="Message status"
                  disabled={isPending}
                  value={m.status}
                  onChange={(e) =>
                    handleMsgStatus(
                      m.id,
                      e.target.value as "unread" | "read" | "replied"
                    )
                  }
                  className="h-9 text-xs shrink-0"
                >
                  <option value="unread">Unread</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </NativeSelect>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
