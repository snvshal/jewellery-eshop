"use client";

import React, { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Edit, Search, Star, Trash2 } from "lucide-react";
import type { Design } from "@/lib/types";
import {
  deleteDesignAction,
  toggleDesignFlagAction,
} from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatWeight, cn } from "@/lib/utils";

export function ProductsTable({ designs }: { designs: Design[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Design | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return designs;
    return designs.filter(
      (d) =>
        d.design_no.toLowerCase().includes(q) ||
        d.item_name.toLowerCase().includes(q) ||
        d.item_group_name.toLowerCase().includes(q) ||
        (d.category_name?.toLowerCase().includes(q) ?? false)
    );
  }, [designs, query]);

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteDesignAction(deleteTarget.id);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  function handleToggle(
    design: Design,
    field: "is_active" | "is_featured",
    nextVal: boolean
  ) {
    startTransition(async () => {
      await toggleDesignFlagAction(design.id, field, nextVal);
      router.refresh();
    });
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by design no, product name, category..."
              className="h-10 pl-9"
            />
          </div>
          <span className="text-xs text-muted-foreground">
            {filtered.length} of {designs.length} products
          </span>
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category / Group</TableHead>
                <TableHead>Net / Gross Wt</TableHead>
                <TableHead>Purity &amp; Rate</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Storefront</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((design) => (
                <TableRow key={design.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative h-11 w-11 rounded border border-border overflow-hidden shrink-0">
                        <Image
                          src={design.photo}
                          alt={design.item_name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">
                          {design.item_name}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {design.design_no}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="text-foreground font-medium">
                      {design.category_name || "—"}
                    </p>
                    <p className="text-muted-foreground">
                      {design.item_group_name}
                    </p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <p className="text-foreground">
                      {formatWeight(design.net_weight)}
                    </p>
                    <p className="text-muted-foreground">
                      Gross {formatWeight(design.gross_weight)}
                    </p>
                  </TableCell>
                  <TableCell className="text-xs">
                    <p className="font-medium text-foreground">
                      {design.sale_rate_number !== null
                        ? formatCurrency(design.sale_rate_number)
                        : "Quote"}
                    </p>
                    <p className="text-muted-foreground">
                      {design.purity_name || "No purity set"}
                    </p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    <Badge
                      variant={
                        design.stock_qty <= 2
                          ? "danger"
                          : design.stock_qty <= 4
                          ? "warning"
                          : "success"
                      }
                    >
                      {design.stock_qty}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Switch
                        checked={design.is_active}
                        disabled={isPending}
                        aria-label={`Toggle ${design.design_no} active`}
                        onCheckedChange={(checked) =>
                          handleToggle(design, "is_active", checked)
                        }
                      />
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          handleToggle(
                            design,
                            "is_featured",
                            !design.is_featured
                          )
                        }
                        title="Toggle homepage featured"
                        className={cn(
                          "p-1 rounded border transition-colors cursor-pointer",
                          design.is_featured
                            ? "border-warning-border bg-warning-bg text-warning-fg"
                            : "border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <Star
                          className={cn(
                            "h-3.5 w-3.5",
                            design.is_featured && "fill-current"
                          )}
                        />
                      </button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/products/${design.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-foreground hover:bg-muted"
                      >
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </Link>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setDeleteTarget(design)}
                        className="inline-flex items-center rounded-md border border-danger-border px-2 py-1.5 text-xs text-danger-fg hover:bg-danger-bg cursor-pointer"
                        aria-label={`Delete ${design.design_no}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={
          deleteTarget
            ? `Delete ${deleteTarget.design_no}?`
            : "Delete Product"
        }
        description={
          deleteTarget
            ? `This permanently removes "${deleteTarget.item_name}" (${deleteTarget.design_no}) from your catalogue.`
            : ""
        }
        confirmLabel="Delete Product"
        pending={isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
