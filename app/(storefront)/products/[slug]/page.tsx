import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { getCompany } from "@/lib/services/company";
import {
  getAllDesigns,
  getDesignBySlug,
  getDesigns,
} from "@/lib/services/designs";
import { ProductDetailView } from "@/components/storefront/product-detail-view";
import { ProductCard } from "@/components/storefront/product-card";

export async function generateStaticParams() {
  const designs = await getAllDesigns(false);
  return designs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const design = await getDesignBySlug(slug);
  if (!design) return { title: "Design Not Found" };
  return {
    title: `${design.item_name} (${design.design_no})`,
    description:
      design.description ||
      `${design.item_name} crafted in gold with ${design.net_weight}g net weight.`,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [design, company] = await Promise.all([
    getDesignBySlug(slug),
    getCompany(),
  ]);

  if (!design) {
    notFound();
  }

  const relatedRes = await getDesigns({
    itemGroup: design.item_group_name,
    perPage: 5,
  });
  const related = relatedRes.items
    .filter((d) => d.id !== design.id)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-20">
      <div className="space-y-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/products" className="hover:text-primary">
            Jewellery
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-foreground font-medium">{design.design_no}</span>
        </nav>

        <ProductDetailView design={design} company={company} />
      </div>

      {related.length > 0 ? (
        <section className="pt-12 border-t border-border space-y-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-gold-deep">
              You May Also Admire
            </p>
            <h2 className="font-serif text-3xl text-foreground mt-1">
              More {design.item_group_name} Designs
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard
                key={item.id}
                design={item}
                currencySymbol={company.currency_symbol}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Loading design details...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
