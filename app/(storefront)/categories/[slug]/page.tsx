import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getCategories, getCategoryBySlug } from "@/lib/services/categories";
import { getCompany } from "@/lib/services/company";
import { getDesignsByCategory, getFilterMetadata } from "@/lib/services/designs";
import { CatalogBrowser } from "@/components/storefront/catalog-browser";
import { Button } from "@/components/ui/button";

export async function generateStaticParams() {
  const categories = await getCategories(true);
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: category.name,
    description: category.description || `${category.name} jewellery collection.`,
  };
}

async function CategoryDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [category, categories, designs, company, meta] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(true),
    getDesignsByCategory(slug),
    getCompany(),
    getFilterMetadata(),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <nav className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-primary">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">{category.name}</span>
      </nav>

      <div className="space-y-3 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Category Collection
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal text-foreground">
          {category.name}
        </h1>
        {category.description ? (
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
            {category.description}
          </p>
        ) : null}
      </div>

      {designs.length === 0 ? (
        <div className="border border-border bg-card py-20 px-6 text-center space-y-4">
          <p className="font-serif text-2xl text-foreground">
            Pieces in {category.name} are crafted to private order
          </p>
          <p className="text-sm text-muted-foreground max-w-lg mx-auto">
            No ready-stock designs are currently assigned to this department.
            Browse our full catalogue or contact our Surat atelier to commission
            a bespoke design.
          </p>
          <div className="flex justify-center gap-4 pt-2">
            <Button asChild>
              <Link href="/products">View All Designs</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/contact">Inquire Bespoke</Link>
            </Button>
          </div>
        </div>
      ) : (
        <CatalogBrowser
          initialDesigns={designs}
          categories={categories}
          itemGroups={meta.itemGroups}
          purities={meta.purities}
          metalTypes={meta.metalTypes}
          currencySymbol={company.currency_symbol}
          hideCategoryFilter
        />
      )}
    </div>
  );
}

export default function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Loading category...
        </div>
      }
    >
      <CategoryDetailContent params={params} />
    </Suspense>
  );
}
