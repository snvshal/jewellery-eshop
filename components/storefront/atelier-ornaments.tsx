import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandCrest({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("h-4 w-4 text-gold", className)}
    >
      <path
        d="M12 2L15.5 8.5L22 12L15.5 15.5L12 22L8.5 15.5L2 12L8.5 8.5L12 2Z"
        stroke="currentColor"
        strokeWidth="1.25"
      />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function BrandMark({
  logoUrl,
  name,
  size = "sm",
  crestClassName,
}: {
  logoUrl?: string | null;
  name: string;
  size?: "sm" | "md";
  crestClassName?: string;
}) {
  if (logoUrl) {
    return (
      <span
        className={cn(
          "relative shrink-0 overflow-hidden rounded-sm",
          size === "md" ? "h-8 w-8" : "h-7 w-7",
        )}
      >
        <Image
          src={logoUrl}
          alt={name}
          fill
          unoptimized
          sizes="32px"
          className="object-contain"
        />
      </span>
    );
  }

  return (
    <BrandCrest
      className={cn(
        "shrink-0",
        size === "md" ? "h-5 w-5" : "h-4 w-4",
        crestClassName,
      )}
    />
  );
}

export function AtelierDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="h-px w-8 bg-gold/50" />
      <BrandCrest className="h-3.5 w-3.5" />
      <span className="h-px w-8 bg-gold/50" />
    </div>
  );
}

export function AtelierSectionHeader({
  eyebrow,
  title,
  italicWord,
  actionHref,
  actionLabel,
}: {
  eyebrow: string;
  title: string;
  italicWord?: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
      <div>
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-gold-deep mb-2">
          <BrandCrest className="h-3 w-3" />
          <span>{eyebrow}</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
          {title}
          {italicWord ? (
            <>
              {" "}
              <em className="italic text-primary">{italicWord}</em>
            </>
          ) : null}
        </h2>
      </div>
      {actionHref && actionLabel ? (
        <Link
          href={actionHref}
          className="gold-underline gap-2 text-xs uppercase tracking-[0.18em] text-primary hover:text-gold-deep pb-1 border-b border-border w-fit"
        >
          {actionLabel} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}
