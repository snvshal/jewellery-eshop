import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatCurrency(
  amount: number | string | null | undefined,
  symbol = "₹"
): string {
  if (amount === null || amount === undefined || amount === "") {
    return "Price on Request";
  }
  const num = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  if (!Number.isFinite(num)) {
    return "Price on Request";
  }
  return `${symbol}${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(num)}`;
}

export function formatWeight(weight: string | number | null | undefined): string {
  if (weight === null || weight === undefined || weight === "") {
    return "—";
  }
  const num = typeof weight === "string" ? Number.parseFloat(weight) : weight;
  if (!Number.isFinite(num)) return "—";
  return `${num.toFixed(3)} g`;
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}
