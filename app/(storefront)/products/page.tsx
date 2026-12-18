import { Suspense } from "react";
import type { Metadata } from "next";
import { getCompany } from "@/lib/services/company";
import { getCategories } from "@/lib/services/categories";
import { getAllDesigns, getFilterMetadata } from "@/lib/services/designs";
import { CatalogBrowser } from "@/components/storefront/catalog-browser";

export const metadata: Metadata = {
  title: "All Jewellery",
  description:
    "Browse Raj Laxmi's complete collection of gold tops, Mangalsutras, ladies watches, and bracelets.",
};

async function ProductsContent({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    group?: string;
    sort?: string;
    q?: string;
  }>;
}) {
  const sp = await searchParams;
  const [company, categories, designs, meta] = await Promise.all([
    getCompany(),
    getCategories(true),
    getAllDesigns(false),
    getFilterMetadata(),
  ]);

  const filterKey = `${sp.category || ""}-${sp.group || ""}-${sp.sort || ""}-${sp.q || ""}`;

  return (
    <CatalogBrowser
      key={filterKey}
      initialDesigns={designs}
      categories={categories}
      itemGroups={meta.itemGroups}
      purities={meta.purities}
      metalTypes={meta.metalTypes}
      currencySymbol={company.currency_symbol}
      defaultCategorySlug={sp.category || ""}
      defaultGroup={sp.group || ""}
      defaultSort={sp.sort || "newest"}
      defaultSearch={sp.q || ""}
    />
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    group?: string;
    sort?: string;
    q?: string;
  }>;
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="space-y-3 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          The Complete Repertoire
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal text-foreground">
          Fine Gold Jewellery
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
          Every design includes certified gross weight, raw material
          deductions, and pure net gold weight.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Loading atelier catalogue...
          </div>
        }
      >
        <ProductsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
