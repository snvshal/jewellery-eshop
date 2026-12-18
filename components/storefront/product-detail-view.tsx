"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Heart,
  MessageCircle,
  Scale,
  ShieldCheck,
  ShoppingBag,
  ZoomIn,
} from "lucide-react";
import type { Company, Design } from "@/lib/types";
import { useShop } from "@/components/providers/shop-provider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculateGstSummary } from "@/lib/pricing";
import { formatCurrency, formatDate, formatWeight, cn } from "@/lib/utils";

export function ProductDetailView({
  design,
  company,
}: {
  design: Design;
  company: Company;
}) {
  const images = Array.from(
    new Set([design.photo, ...(design.extra_photos || [])])
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const { addToCart, toggleWishlist, isInWishlist, hydrated, notify } = useShop();
  const wished = hydrated && isInWishlist(design.id);

  const selectedImage = images[selectedIndex] || design.photo;

  const whatsappText = encodeURIComponent(
    `Hello ${company.company_name}, I would like to inquire about Design ${design.design_no} (${design.item_name}, Net Weight ${design.net_weight}g).`
  );
  const whatsappLink = `https://wa.me/${company.country_phone_code}${company.company_contact_number}?text=${whatsappText}`;

  async function copyDesignNo() {
    try {
      await navigator.clipboard.writeText(design.design_no);
      setCopied(true);
      notify(`Copied Design No. ${design.design_no}`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  }

  const gstSummary =
    design.sale_rate_number !== null
      ? calculateGstSummary([
          {
            unitRate: design.sale_rate ?? design.sale_rate_number,
            quantity: 1,
          },
        ])
      : null;

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-square w-full overflow-hidden atelier-frame bg-card p-1.5 group">
            <div className="relative h-full w-full overflow-hidden studio-backdrop">
              <Image
                src={selectedImage}
                alt={`${design.item_name} ${design.design_no}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Inspect design photograph"
                className="absolute right-4 bottom-4 inline-flex items-center gap-1.5 bg-card/95 backdrop-blur-sm border border-border px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-foreground hover:bg-primary hover:text-primary-foreground transition-colors cursor-pointer"
              >
                <ZoomIn className="h-3.5 w-3.5" />
                Inspect ({selectedIndex + 1}/{images.length})
              </button>
            </div>
          </div>

          {images.length > 1 ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className={cn(
                    "relative aspect-square overflow-hidden border bg-card cursor-pointer transition-all",
                    selectedIndex === idx
                      ? "border-primary ring-1 ring-primary"
                      : "border-border opacity-75 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${design.design_no} view ${idx + 1}`}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Product Specifications & Actions */}
        <div className="lg:col-span-5 space-y-7">
          <div className="space-y-3 border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {design.category_name ? (
                <Link href={`/categories/${design.category_slug}`}>
                  <Badge variant="gold">{design.category_name}</Badge>
                </Link>
              ) : null}
              <Badge variant="outline">{design.item_group_name}</Badge>
              {design.purity_name ? (
                <Badge variant="default">
                  {design.purity_name}
                  {design.purity ? ` · ${design.purity}%` : ""}
                </Badge>
              ) : null}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <p className="font-mono text-xs tracking-wider text-muted-foreground">
                DESIGN NO. {design.design_no}
                {design.sku ? ` · SKU ${design.sku}` : ""}
              </p>
              <button
                type="button"
                onClick={copyDesignNo}
                title="Copy Design No"
                className="inline-flex items-center gap-1 text-[11px] text-gold-deep hover:text-primary cursor-pointer"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-emerald-700" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>

            <h1 className="font-serif text-4xl font-normal text-foreground">
              {design.item_name}
            </h1>

            <div className="pt-2 space-y-1">
              <div className="flex items-baseline gap-3">
                <span className="font-serif text-3xl text-foreground">
                  {design.sale_rate_number !== null
                    ? formatCurrency(
                        design.sale_rate_number,
                        company.currency_symbol
                      )
                    : "Price on Request"}
                </span>
                {gstSummary !== null && design.sale_rate_number !== null ? (
                  <span className="text-xs text-muted-foreground">
                    (Est.{" "}
                    {formatCurrency(
                      gstSummary.totalAmount,
                      company.currency_symbol
                    )}{" "}
                    incl. {gstSummary.gstRatePercent}% GST)
                  </span>
                ) : null}
              </div>
            </div>

            <p className="text-sm leading-relaxed text-pretty text-muted-foreground pt-1">
              {design.description ||
                "Handcrafted in our Surat atelier with certified gold proportions and verified net weight documentation."}
            </p>
          </div>

          {/* Availability */}
          <div className="flex items-center justify-between text-xs">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 font-medium",
                design.stock_qty > 0 ? "text-emerald-800" : "text-gold-deep"
              )}
            >
              <Check className="h-4 w-4" />
              {design.stock_qty > 0
                ? `In Vault (${design.stock_qty} ready for insured dispatch)`
                : "Available on Bespoke Atelier Order (7–10 days)"}
            </span>
            <span className="text-muted-foreground">
              Added {formatDate(design.created_at)}
            </span>
          </div>

          {/* Quantity + Actions */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-input bg-card h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-10 h-full text-sm hover:bg-surface cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm font-mono">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-10 h-full text-sm hover:bg-surface cursor-pointer"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <Button
                size="lg"
                className="flex-1"
                onClick={() => addToCart(design, quantity, true)}
              >
                <ShoppingBag className="h-4 w-4" />
                {design.sale_rate_number !== null
                  ? "Add to Shopping Bag"
                  : "Add to Quote Request"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-12 w-12"
                onClick={() => toggleWishlist(design)}
                aria-label="Save to wishlist"
              >
                <Heart
                  className={cn("h-4 w-4", wished && "fill-gold text-gold")}
                />
              </Button>
            </div>

            <Button
              asChild
              variant="outline"
              className="w-full text-xs uppercase tracking-[0.16em]"
            >
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4 text-gold-deep" />
                Inquire on WhatsApp Concierge
              </a>
            </Button>
          </div>

          {/* Weight & Material Breakdown */}
          <div className="border border-border bg-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-primary font-medium">
              <Scale className="h-4 w-4 text-gold" />
              Weight &amp; Assay Specifications
            </div>

            <div className="grid grid-cols-2 gap-y-3 gap-x-6 text-sm border-t border-border/60 pt-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gross Weight</span>
                <span className="font-mono text-foreground">
                  {formatWeight(design.gross_weight)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Less Weight</span>
                <span className="font-mono text-foreground">
                  {formatWeight(design.less_weight)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Net Gold Weight</span>
                <span className="font-mono font-medium text-foreground">
                  {formatWeight(design.net_weight)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Carat Weight</span>
                <span className="font-mono text-foreground">
                  {design.carat_weight} ct
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Metal Tone</span>
                <span className="text-foreground">{design.metal_type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Purity</span>
                <span className="text-foreground">
                  {design.purity_name || "On Request"}
                  {design.purity ? ` (${design.purity}%)` : ""}
                </span>
              </div>
            </div>

            {design.less_weight_item.length > 0 ? (
              <div className="pt-4 border-t border-border/60 space-y-2">
                <p className="text-[11px] uppercase tracking-[0.16em] text-gold-deep font-medium">
                  Stone / Raw Material Breakdown
                </p>
                <Table className="text-xs">
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-2 py-1.5 font-normal">Type</TableHead>
                      <TableHead className="px-2 py-1.5 font-normal">Weight</TableHead>
                      <TableHead className="px-2 py-1.5 font-normal">Pcs</TableHead>
                      <TableHead className="px-2 py-1.5 font-normal text-right">
                        Calculated
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {design.less_weight_item.map((item, idx) => (
                      <TableRow key={`${item.item_id}-${idx}`}>
                        <TableCell className="px-2 py-2 text-foreground">
                          {item.item_type}
                        </TableCell>
                        <TableCell className="px-2 py-2 font-mono">
                          {item.weight} g
                        </TableCell>
                        <TableCell className="px-2 py-2 font-mono">
                          {item.pcs || "—"}
                        </TableCell>
                        <TableCell className="px-2 py-2 font-mono text-right">
                          {item.calculated_on} ({item.calculated_on_type})
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : null}
          </div>

          {/* Authenticity Guarantee */}
          <div className="flex items-start gap-3 bg-surface p-4 border border-border text-xs text-muted-foreground">
            <ShieldCheck className="h-5 w-5 text-gold-deep shrink-0 mt-0.5" />
            <p className="leading-relaxed text-pretty">
              Delivered with {company.company_name}&apos;s assay certificate and
              tamper-evident insured courier packaging from{" "}
              {company.company_address}.
            </p>
          </div>
        </div>
      </div>

      {/* Inspection Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="max-w-4xl bg-card p-4 sm:p-6">
          <DialogTitle className="text-lg font-serif mb-3">
            {design.item_name} · {design.design_no}
          </DialogTitle>
          <div className="relative aspect-[4/3] w-full bg-background border border-border">
            <Image
              src={selectedImage}
              alt={`${design.item_name} zoomed view`}
              fill
              sizes="900px"
              className="object-contain"
            />
            {images.length > 1 ? (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setSelectedIndex(
                      (prev) => (prev - 1 + images.length) % images.length
                    )
                  }
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 bg-card/90 border border-input flex items-center justify-center hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setSelectedIndex((prev) => (prev + 1) % images.length)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 bg-card/90 border border-input flex items-center justify-center hover:bg-primary hover:text-primary-foreground cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
