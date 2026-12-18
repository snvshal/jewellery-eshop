"use client";

import React, { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Check, Save, Search } from "lucide-react";
import type { Design } from "@/lib/types";
import {
  bulkUpdateInventoryAction,
  updateInventoryAction,
} from "@/lib/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatWeight, cn } from "@/lib/utils";

type DraftMap = Record<string, { stock: number; rate: string }>;

export function InventoryManager({ designs }: { designs: Design[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [drafts, setDrafts] = useState<DraftMap>({});
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [bulkFeedback, setBulkFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function getValues(d: Design) {
    return (
      drafts[d.id] ?? {
        stock: d.stock_qty,
        rate: d.sale_rate ?? "",
      }
    );
  }

  function isDirty(d: Design) {
    const draft = drafts[d.id];
    if (!draft) return false;
    return draft.stock !== d.stock_qty || draft.rate !== (d.sale_rate ?? "");
  }

  function setDraft(id: string, stock: number, rate: string) {
    setDrafts((prev) => ({
      ...prev,
      [id]: { stock, rate },
    }));
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return designs.filter((d) => {
      if (lowOnly && d.stock_qty > 3) return false;
      if (!q) return true;
      return (
        d.design_no.toLowerCase().includes(q) ||
        d.item_name.toLowerCase().includes(q)
      );
    });
  }, [designs, query, lowOnly]);

  const dirtyUpdates = useMemo(
    () =>
      designs
        .filter((d) => {
          const draft = drafts[d.id];
          return (
            Boolean(draft) &&
            (draft.stock !== d.stock_qty || draft.rate !== (d.sale_rate ?? ""))
          );
        })
        .map((d) => {
          const v = drafts[d.id];
          return {
            id: d.id,
            stockQty: v.stock,
            saleRate: v.rate.trim() || null,
          };
        }),
    [designs, drafts]
  );

  function saveRow(d: Design) {
    const v = getValues(d);
    startTransition(async () => {
      const res = await updateInventoryAction(
        d.id,
        Number(v.stock),
        v.rate || null
      );
      if (!res.ok) {
        setBulkFeedback({ ok: false, message: res.message });
        return;
      }
      setBulkFeedback(null);
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[d.id];
        return copy;
      });
      setSavedIds((prev) => ({ ...prev, [d.id]: true }));
      router.refresh();
      window.setTimeout(() => {
        setSavedIds((prev) => ({ ...prev, [d.id]: false }));
      }, 1800);
    });
  }

  function saveAll() {
    if (dirtyUpdates.length === 0) return;
    startTransition(async () => {
      const res = await bulkUpdateInventoryAction(dirtyUpdates);
      if (!res.ok) {
        setBulkFeedback({ ok: false, message: res.message });
        return;
      }
      setDrafts({});
      setBulkFeedback({ ok: true, message: res.message });
      router.refresh();
      window.setTimeout(() => setBulkFeedback(null), 2600);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search design no or name..."
              className="h-10 pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="low-only"
              checked={lowOnly}
              onCheckedChange={setLowOnly}
            />
            <label
              htmlFor="low-only"
              className="text-xs text-foreground cursor-pointer"
            >
              Low stock only (&le; 3)
            </label>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {bulkFeedback ? (
            <span
              className={cn(
                "text-xs font-medium",
                bulkFeedback.ok ? "text-success-fg" : "text-destructive"
              )}
            >
              {bulkFeedback.message}
            </span>
          ) : null}
          {dirtyUpdates.length > 0 ? (
            <Button
              type="button"
              variant="gold"
              size="sm"
              disabled={isPending}
              onClick={saveAll}
            >
              <Save className="h-3.5 w-3.5" />
              Save All ({dirtyUpdates.length})
            </Button>
          ) : null}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Net Gold Wt</TableHead>
              <TableHead>Sale Rate (₹)</TableHead>
              <TableHead>Vault Qty</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Update</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((design) => {
              const v = getValues(design);
              const dirty = isDirty(design);
              const saved = savedIds[design.id];
              return (
                <TableRow
                  key={design.id}
                  className={cn(dirty && "bg-warning-bg/70")}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative h-10 w-10 rounded border border-border overflow-hidden shrink-0">
                        <Image
                          src={design.photo}
                          alt={design.item_name}
                          fill
                          sizes="40px"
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
                  <TableCell className="font-mono text-xs text-foreground">
                    {formatWeight(design.net_weight)}
                  </TableCell>
                  <TableCell>
                    <Input
                      type="text"
                      value={v.rate}
                      onChange={(e) =>
                        setDraft(design.id, v.stock, e.target.value)
                      }
                      placeholder="Quote only"
                      className="h-9 w-32 font-mono text-xs"
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min={0}
                      value={v.stock}
                      onChange={(e) =>
                        setDraft(design.id, Number(e.target.value), v.rate)
                      }
                      className="h-9 w-20 font-mono text-xs"
                    />
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        v.stock === 0
                          ? "danger"
                          : v.stock <= 3
                          ? "warning"
                          : "success"
                      }
                    >
                      {v.stock === 0
                        ? "Out of stock"
                        : v.stock <= 3
                        ? "Low"
                        : "Healthy"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      type="button"
                      variant={dirty ? "default" : "outline"}
                      size="sm"
                      onClick={() => saveRow(design)}
                      disabled={isPending || (!dirty && !saved)}
                    >
                      {saved ? (
                        <Check className="h-3.5 w-3.5 text-success-fg" />
                      ) : null}
                      {saved ? "Saved" : "Save"}
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
