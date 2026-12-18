import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Award, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { getCompany } from "@/lib/services/company";
import { getFeaturedCategories } from "@/lib/services/categories";
import { getDesigns, getTopOrderedDesignIds } from "@/lib/services/designs";
import { ProductCard } from "@/components/storefront/product-card";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import {
  AtelierDivider,
  AtelierSectionHeader,
  BrandCrest,
} from "@/components/storefront/atelier-ornaments";

export default async function HomePage() {
  const [company, featuredCategories, allDesignsRes, topOrderedIdsList] =
    await Promise.all([
      getCompany(),
      getFeaturedCategories(),
      getDesigns({ sort: "newest", perPage: 24 }),
      getTopOrderedDesignIds(5),
    ]);

  const allDesigns = allDesignsRes.items;
  const newArrivals = allDesigns.slice(0, 4);
  const featuredDesigns = allDesigns.filter((d) => d.is_featured).slice(0, 4);
  const heroPrimary = allDesigns[0];
  const heroSecondary = allDesigns[1] ?? allDesigns[0];
  const sortedCategories = [...featuredCategories].sort(
    (a, b) => (b.product_count ?? 0) - (a.product_count ?? 0)
  );
  const silhouettes = Array.from(
    new Map(
      allDesigns.map((d) => [
        d.item_group_name,
        {
          name: d.item_group_name,
          photo: d.photo,
          count: allDesigns.filter(
            (x) => x.item_group_name === d.item_group_name
          ).length,
        },
      ])
    ).values()
  );

  // Only show Best-Selling / Most Requested section using recorded order_items data
  const topOrderedIds = new Set(topOrderedIdsList);
  const bestSellers = allDesigns.filter((d) => topOrderedIds.has(d.id));

  return (
    <div className="flex flex-col">
      {/* 1. Editorial Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-22">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2 border border-border bg-card/85 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.22em] text-gold-deep">
                <BrandCrest className="h-3.5 w-3.5" />
                {company.tagline}
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-normal leading-[1.08] tracking-tight text-foreground">
                Heirloom Gold,{" "}
                <em className="italic text-primary">Sculpted</em> for Quiet
                Luxury.
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-pretty text-muted-foreground">
                Discover {company.company_name}&apos;s curated repertoire of
                hallmarked gold tops, ceremonial Mangalsutras, cast gold
                watches, and artisan bracelets—handcrafted at our Adajan, Surat
                atelier.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/products"
                  className="h-12 px-8 bg-primary text-primary-foreground text-xs uppercase tracking-[0.2em] font-medium hover:bg-primary-hover transition-colors inline-flex items-center gap-2.5"
                >
                  Explore Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="h-12 px-8 border border-input bg-card/80 text-primary text-xs uppercase tracking-[0.2em] font-medium hover:border-primary hover:bg-card transition-colors inline-flex items-center"
                >
                  Browse Categories
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-border max-w-lg">
                <div>
                  <p className="font-serif text-2xl text-primary">22 KT</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    BIS Certified
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-primary">
                    {allDesigns.length}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    Atelier Designs
                  </p>
                </div>
                <div>
                  <p className="font-serif text-2xl text-primary">Surat</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                    Direct Craft
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Dual Editorial Frames */}
            <div className="lg:col-span-6 grid grid-cols-12 gap-4 items-end">
              {heroPrimary ? (
                <Link
                  href={`/products/${heroPrimary.slug}`}
                  className="col-span-7 group relative aspect-[3/4] overflow-hidden atelier-frame bg-card p-1.5 shadow-sm"
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <Image
                      src={heroPrimary.photo}
                      alt={heroPrimary.item_name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 60vw, 32vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-5 text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-soft">
                        {heroPrimary.design_no}
                      </span>
                      <p className="font-serif text-xl">{heroPrimary.item_name}</p>
                    </div>
                  </div>
                </Link>
              ) : null}

              {heroSecondary ? (
                <Link
                  href={`/products/${heroSecondary.slug}`}
                  className="col-span-5 group relative aspect-[3/4] overflow-hidden atelier-frame bg-card p-1.5 shadow-sm mb-8"
                >
                  <div className="relative h-full w-full overflow-hidden">
                    <Image
                      src={heroSecondary.photo}
                      alt={heroSecondary.item_name}
                      fill
                      priority
                      sizes="(max-width: 1024px) 40vw, 22vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 text-white">
                      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-soft">
                        {heroSecondary.design_no}
                      </span>
                      <p className="font-serif text-lg leading-tight">
                        {heroSecondary.item_name}
                      </p>
                    </div>
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-gold shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-medium text-primary">
                Verified Net Weight
              </p>
              <p className="text-xs text-muted-foreground">
                Full gross &amp; stone deduction specs
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award className="h-5 w-5 text-gold shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-medium text-primary">
                Hallmarked Gold
              </p>
              <p className="text-xs text-muted-foreground">
                Transparent purity certification
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-gold shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-medium text-primary">
                Insured Delivery
              </p>
              <p className="text-xs text-muted-foreground">
                Tamper-evident vault logistics
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-5 w-5 text-gold shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.14em] font-medium text-primary">
                Custom Atelier Orders
              </p>
              <p className="text-xs text-muted-foreground">
                Tailored sizing &amp; rate quotes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Categories */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-20">
        <AtelierSectionHeader
          eyebrow="Curated Departments"
          title="Shop by"
          italicWord="Category"
          actionHref="/categories"
          actionLabel="All Categories"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {sortedCategories.slice(0, 4).map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="group relative aspect-[4/3] overflow-hidden border border-border bg-surface hover:border-gold transition-colors"
            >
              {category.image_url ? (
                <Image
                  src={category.image_url}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold-soft">
                  {category.product_count ?? 0}{" "}
                  {category.product_count === 1 ? "Design" : "Designs"}
                </p>
                <h3 className="font-serif text-2xl mt-1">{category.name}</h3>
                <span className="mt-2 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-white/90 group-hover:text-gold-soft transition-colors">
                  Explore <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Silhouette Quick Nav */}
        {silhouettes.length > 0 ? (
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
            {silhouettes.map((sil) => (
              <Link
                key={sil.name}
                href={`/products?group=${encodeURIComponent(sil.name)}`}
                className="flex items-center justify-between border border-border bg-card px-5 py-4 hover:border-gold transition-colors group"
              >
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-primary font-medium group-hover:text-gold-deep">
                    {sil.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {sil.count} {sil.count === 1 ? "piece" : "pieces"}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-gold-deep transition-transform group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* 3. New Arrivals */}
      <section className="bg-card border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <AtelierSectionHeader
            eyebrow="Just Unveiled"
            title="New"
            italicWord="Arrivals"
            actionHref="/products?sort=newest"
            actionLabel="View All Arrivals"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {newArrivals.map((design) => (
              <ProductCard
                key={design.id}
                design={design}
                currencySymbol={company.currency_symbol}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Promotional Editorial Banners */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="relative overflow-hidden border border-border bg-primary text-white min-h-[360px] flex items-end p-8 sm:p-10 ring-1 ring-inset ring-gold/35">
            <Image
              src="https://storage.socioledger.com/aanyor/gold/attachment/20261004/c69d8944-ccfa-44e9-988f-baee9c4b7a42-5068.jpg"
              alt="Bridal Mangalsutras"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-50"
            />
            <div className="relative z-10 max-w-md space-y-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-gold-soft">
                Bridal Heritage
              </p>
              <h3 className="font-serif text-3xl font-normal">
                Ceremonial <em className="italic">Mangalsutras</em>
              </h3>
              <p className="text-sm text-white/85 leading-relaxed text-pretty">
                Sacred proportions from 20 g to 600 g heirloom editions,
                crafted with meticulous beadwork and lasting poise.
              </p>
              <Link
                href="/products?group=Mangalsutra"
                className="inline-flex items-center gap-2 pt-2 text-xs uppercase tracking-[0.18em] text-gold-soft hover:text-white"
              >
                Shop Mangalsutras <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="relative overflow-hidden border border-border bg-primary text-white min-h-[360px] flex items-end p-8 sm:p-10 ring-1 ring-inset ring-gold/35">
            <Image
              src="https://storage.aanyor.com/aanyor/gold/attachment/20251101/fdc9e07a-33c1-4ed7-ae85-8434d928eefd-0667.jpg"
              alt="Cast Gold Ladies Watches"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-50"
            />
            <div className="relative z-10 max-w-md space-y-3">
              <p className="text-[11px] uppercase tracking-[0.22em] text-gold-soft">
                Statement Wristwear
              </p>
              <h3 className="font-serif text-3xl font-normal">
                Gold Ladies <em className="italic">Watches &amp; Bracelets</em>
              </h3>
              <p className="text-sm text-white/85 leading-relaxed text-pretty">
                Sculptural cast-gold timepiece straps and articulated bracelets
                engineered for fluid drape.
              </p>
              <Link
                href="/products?group=WATCH"
                className="inline-flex items-center gap-2 pt-2 text-xs uppercase tracking-[0.18em] text-gold-soft hover:text-white"
              >
                Explore Wristwear <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Collections */}
      <section className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 pb-20">
        <AtelierSectionHeader
          eyebrow="Atelier Signatures"
          title="Featured"
          italicWord="Jewellery"
          actionHref="/products"
          actionLabel="Browse Full Catalogue"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDesigns.map((design) => (
            <ProductCard
              key={design.id}
              design={design}
              currencySymbol={company.currency_symbol}
            />
          ))}
        </div>
      </section>

      {/* 6. Best-Selling / Most Requested (backed by recorded order_items) */}
      {bestSellers.length > 0 ? (
        <section className="bg-surface border-y border-border">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
            <AtelierSectionHeader
              eyebrow="Client Recorded Orders"
              title="Most Requested"
              italicWord="Designs"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {bestSellers.slice(0, 4).map((design) => (
                <ProductCard
                  key={design.id}
                  design={design}
                  currencySymbol={company.currency_symbol}
                />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 7. Brand Story & Heritage */}
      <section className="bg-card border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 relative aspect-[4/3] overflow-hidden atelier-frame bg-background p-2">
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src="https://storage.socioledger.com/aanyor/gold/attachment/20261215/4e124fbe-870c-415e-a714-cd4234e3bdc0-1041.jpg"
                alt="Raj Laxmi Gold Craftsmanship"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-gold-deep">
              <BrandCrest className="h-3.5 w-3.5" />
              <span>The House of {company.company_name}</span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground leading-snug">
              Precision Weights, Pure Gold &amp;{" "}
              <em className="italic text-primary">Transparent</em> Craftsmanship
              from Surat.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
              Every creation leaving our Adajan, Surat studio is documented to
              the thousandth of a gram—detailing gross weight, raw material
              deductions, and pure net gold content. Whether you seek a
              ready-to-ship 22 KT signature or a bespoke bridal commission, our
              craftsmen uphold timeless standards.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link
                href="/about"
                className="h-11 px-7 bg-primary text-primary-foreground text-xs uppercase tracking-[0.18em] inline-flex items-center hover:bg-primary-hover transition-colors"
              >
                Read Our Story
              </Link>
              <Link
                href="/contact"
                className="h-11 px-7 border border-border text-primary text-xs uppercase tracking-[0.18em] inline-flex items-center hover:border-primary transition-colors"
              >
                Visit Surat Showroom
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <section className="bg-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center space-y-5">
          <AtelierDivider />
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
            The Private Registry
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-foreground">
            Receive Private Atelier{" "}
            <em className="italic text-primary">Previews</em>
          </h2>
          <p className="max-w-lg text-sm text-muted-foreground text-pretty">
            Be first to view newly forged bridal Mangalsutras, limited 22 KT
            drops, and seasonal showroom exhibitions in Surat.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  );
}
