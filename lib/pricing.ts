export const DEFAULT_GST_RATE_PERCENT = 3;

const MINOR_UNITS_FACTOR = BigInt(100);
const BPS_DENOMINATOR = BigInt(10000);
const BPS_HALF = BigInt(5000);

export function getConfiguredGstRatePercent(): number {
  const raw = process.env.NEXT_PUBLIC_GST_RATE_PERCENT?.trim();
  if (!raw) return DEFAULT_GST_RATE_PERCENT;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > 28) {
    return DEFAULT_GST_RATE_PERCENT;
  }
  return Math.round(parsed * 100) / 100;
}

/**
 * Parses a numeric or decimal string money value into exact integer minor units (1/100th).
 * Uses string splitting rather than floating-point multiplication to avoid precision drift.
 */
export function parseMoneyToMinorUnits(
  value: string | number | null | undefined
): bigint {
  if (value === null || value === undefined || value === "") {
    return BigInt(0);
  }

  const raw =
    typeof value === "number"
      ? Number.isFinite(value)
        ? value.toString()
        : ""
      : value.trim();

  if (!raw) return BigInt(0);

  const match = raw.match(/^(\d+)(?:\.(\d+))?$/);
  if (!match) return BigInt(0);

  const wholePart = BigInt(match[1]);
  const fracRaw = match[2] ?? "";
  const padded = `${fracRaw}000`;
  let fracMinor = BigInt(padded.slice(0, 2));

  // Half-up rounding if more than 2 fractional digits are supplied
  if (fracRaw.length > 2 && Number(padded[2]) >= 5) {
    fracMinor += BigInt(1);
  }

  return wholePart * MINOR_UNITS_FACTOR + fracMinor;
}

export function minorUnitsToNumber(minor: bigint): number {
  return Number(minor) / 100;
}

export function sumLineItemsMinor(
  items: Array<{ unitRate: string | number | null | undefined; quantity: number }>
): bigint {
  let totalMinor = BigInt(0);
  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) continue;
    const unitMinor = parseMoneyToMinorUnits(item.unitRate);
    if (unitMinor <= BigInt(0)) continue;
    totalMinor += unitMinor * BigInt(item.quantity);
  }
  return totalMinor;
}

export function calculateGstMinor(
  subtotalMinor: bigint,
  gstRatePercent = getConfiguredGstRatePercent()
): bigint {
  if (subtotalMinor <= BigInt(0) || gstRatePercent <= 0) {
    return BigInt(0);
  }
  const gstBps = BigInt(Math.round(gstRatePercent * 100));
  return (subtotalMinor * gstBps + BPS_HALF) / BPS_DENOMINATOR;
}

export function calculateGstSummary(
  items: Array<{ unitRate: string | number | null | undefined; quantity: number }>,
  gstRatePercent = getConfiguredGstRatePercent()
): {
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  gstRatePercent: number;
} {
  const subtotalMinor = sumLineItemsMinor(items);
  const taxMinor = calculateGstMinor(subtotalMinor, gstRatePercent);
  const totalMinor = subtotalMinor + taxMinor;

  return {
    subtotal: minorUnitsToNumber(subtotalMinor),
    taxAmount: minorUnitsToNumber(taxMinor),
    totalAmount: minorUnitsToNumber(totalMinor),
    gstRatePercent,
  };
}
