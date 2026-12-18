import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCategories } from "@/lib/services/categories";
import { getFilterMetadata } from "@/lib/services/designs";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore Raj Laxmi jewellery collections across CZ, Casting, Solitaire, Cocktail, Antique, and everyday styles.",
};

export default async function CategoriesPage() {
  const [categories, meta] = await Promise.all([
    getCategories(true),
    getFilterMetadata(),
  ]);

  const visibleCategories = categories.filter(
    (c) => c.name.toLowerCase() !== "test"
  );

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="space-y-3 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Curated Departments
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal text-foreground">
          Jewellery Categories
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
          Browse by signature atelier category or filter directly by jewellery
          form.
        </p>
      </div>

      {/* Item Group Quick Bar */}
      <div className="border border-border bg-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-gold-deep">
            Browse by Jewellery Form
          </p>
          <p className="text-sm text-muted-foreground mt-0.5">
            Direct filter across all silhouettes in the vault
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {meta.itemGroups.map((group) => (
            <Link
              key={group}
              href={`/products?group=${encodeURIComponent(group)}`}
              className="px-4 py-2 border border-input bg-background text-xs uppercase tracking-[0.16em] text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
            >
              {group}
            </Link>
          ))}
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {visibleCategories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="group border border-border bg-card overflow-hidden flex flex-col transition-all hover:border-gold hover:shadow-md"
          >
            <div className="relative aspect-[16/10] bg-surface overflow-hidden">
              {cat.image_url ? (
                <Image
                  src={cat.image_url}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="h-full w-full flex items-center justify-center font-serif text-2xl text-gold-deep">
                  {cat.name}
                </div>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-foreground group-hover:text-primary transition-colors">
                    {cat.name}
                  </h2>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {cat.product_count ?? 0} pcs
                  </span>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
                  {cat.description ||
                    "Curated gold creations crafted in our Surat workshop."}
                </p>
              </div>
              <span className="gold-underline gap-2 text-xs uppercase tracking-[0.18em] text-primary group-hover:text-gold-deep w-fit">
                Explore Category <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
