import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { getCompany } from "@/lib/services/company";
import { getFilterMetadata, searchDesigns } from "@/lib/services/designs";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Search Jewellery",
  description:
    "Search Raj Laxmi jewellery designs by design number, category, purity, or style.",
};

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const trimmed = q.trim();
  const [company, results, meta] = await Promise.all([
    getCompany(),
    searchDesigns(trimmed),
    getFilterMetadata(),
  ]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <form
          action="/search"
          method="GET"
          className="flex flex-col sm:flex-row gap-3 max-w-2xl"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              name="q"
              defaultValue={trimmed}
              autoFocus
              placeholder="Search by design no (LT0017, Sutra0015), category, or 22 KT..."
              className="h-12 pl-10"
            />
          </div>
          <Button type="submit" size="lg" className="text-xs uppercase tracking-[0.18em]">
            Search
          </Button>
        </form>

        {meta.itemGroups.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground mr-1">
              Quick Filter:
            </span>
            {meta.itemGroups.map((group) => (
              <Link
                key={group}
                href={`/search?q=${encodeURIComponent(group)}`}
                className="border border-border bg-card px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] text-foreground hover:border-primary hover:text-primary transition-colors"
              >
                {group}
              </Link>
            ))}
            {trimmed ? (
              <Link
                href="/search"
                className="px-2.5 py-1.5 text-[11px] uppercase tracking-[0.14em] text-muted-foreground hover:text-primary underline underline-offset-4"
              >
                Clear
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <p className="text-sm text-muted-foreground text-pretty">
          {trimmed ? (
            <>
              Found <strong className="text-foreground">{results.length}</strong>{" "}
              {results.length === 1 ? "result" : "results"} for &ldquo;
              <span className="text-foreground font-medium">{trimmed}</span>
              &rdquo;
            </>
          ) : (
            <>Showing all {results.length} designs in catalogue</>
          )}
        </p>
        <Link
          href="/products"
          className="gold-underline text-xs uppercase tracking-[0.16em] text-gold-deep hover:text-primary"
        >
          Advanced Filters →
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="border border-border bg-card py-20 px-6 text-center space-y-4">
          <p className="font-serif text-2xl text-foreground">
            No matching designs found
          </p>
          <p className="text-sm text-muted-foreground text-pretty">
            Try searching for &ldquo;Ladies Tops&rdquo;, &ldquo;Mangalsutra&rdquo;,
            &ldquo;Watch&rdquo;, &ldquo;Bracelet&rdquo;, or &ldquo;LT0017&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {results.map((design) => (
            <ProductCard
              key={design.id}
              design={design}
              currencySymbol={company.currency_symbol}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8">
      <div className="space-y-2">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Catalogue Lookup
        </p>
        <h1 className="font-serif text-4xl font-normal text-foreground">
          Search Fine Jewellery
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="py-16 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Searching vault...
          </div>
        }
      >
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
