import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Award, MapPin, Scale, ShieldCheck } from "lucide-react";
import { getCompany } from "@/lib/services/company";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Our Heritage",
  description:
    "Discover Raj Laxmi's Surat gold craftsmanship, purity standards, and bespoke atelier services.",
};

export default async function AboutPage() {
  const company = await getCompany();

  return (
    <div className="flex flex-col">
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
              Heritage &amp; Philosophy
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal text-foreground leading-tight">
              The House of {company.company_name}
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed text-pretty max-w-2xl">
              Based in Adajan, Surat—India&apos;s storied heart of fine
              jewellery craftsmanship—{company.company_name} unites classical
              goldsmithing with radical transparency in weight, purity, and
              craftsmanship.
            </p>
          </div>
          <div className="lg:col-span-5 relative aspect-[4/3] atelier-frame bg-card p-1.5 overflow-hidden">
            <div className="relative h-full w-full overflow-hidden">
              <Image
                src="https://storage.socioledger.com/aanyor/gold/attachment/20261215/fd8c73b8-62a3-4d51-8b9c-e18d93bf321b-1308.jpg"
                alt={company.company_name}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="border border-border bg-card p-8 space-y-3">
          <Scale className="h-6 w-6 text-gold" />
          <h2 className="font-serif text-2xl text-foreground">
            Thousandth-Gram Precision
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
            Every design record breaks down gross weight, raw material / stone
            deductions, and exact net gold weight so clients buy with complete
            clarity.
          </p>
        </div>

        <div className="border border-border bg-card p-8 space-y-3">
          <Award className="h-6 w-6 text-gold" />
          <h2 className="font-serif text-2xl text-foreground">
            Certified Purity
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
            From 22 KT (91.60%) hallmark signatures to heirloom bridal
            commissions, each creation undergoes stringent assay verification.
          </p>
        </div>

        <div className="border border-border bg-card p-8 space-y-3">
          <ShieldCheck className="h-6 w-6 text-gold" />
          <h2 className="font-serif text-2xl text-foreground">
            Private Appointments
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed text-pretty">
            Visit our Surat atelier for bespoke bridal consultations, live gold
            rate locks, and tailored sizing across watches, bracelets, and
            Mangalsutras.
          </p>
        </div>
      </section>

      <section className="bg-card border-t border-border">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-xl">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-gold-deep">
              <MapPin className="h-4 w-4" /> Surat Atelier
            </div>
            <h3 className="font-serif text-2xl text-foreground">
              {company.company_address}
            </h3>
            <p className="text-sm text-muted-foreground">
              Direct Concierge: +{company.country_phone_code}{" "}
              {company.company_contact_number} · {company.company_email}
            </p>
          </div>
          <Button asChild size="lg" className="text-xs uppercase tracking-[0.18em] shrink-0">
            <Link href="/contact">Book Appointment</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
