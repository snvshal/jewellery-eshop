import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import type { Company } from "@/lib/types";
import { BrandMark } from "@/components/storefront/atelier-ornaments";

export function StorefrontFooter({ company }: { company: Company }) {
  const socials = [
    { label: "WhatsApp", href: company.whatsapp_url },
    { label: "Instagram", href: company.instagram_url },
    { label: "Facebook", href: company.facebook_url },
    { label: "LinkedIn", href: company.linkedin_url },
    { label: "YouTube", href: company.youtube_url },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="bg-primary text-primary-foreground/90 mt-auto border-t border-gold/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-y-12 md:gap-x-10">
          {/* Brand Column */}
          <div className="lg:col-span-5 lg:pr-10 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <BrandMark
                  logoUrl={company.company_logo}
                  name={company.company_name}
                  size="md"
                  crestClassName="text-gold-soft"
                />
                <h3 className="font-serif text-xl sm:text-2xl tracking-[0.14em] uppercase text-primary-foreground leading-none">
                  {company.company_name}
                </h3>
              </div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-gold-soft/90">
                {company.tagline}
              </p>
            </div>

            <p className="text-sm leading-relaxed text-pretty text-primary-foreground/75 max-w-sm">
              Crafted with certified gold purity and enduring artistry. Every
              piece balances heirloom warmth with quiet contemporary grace.
            </p>

            {socials.length > 0 ? (
              <div className="flex flex-wrap gap-2.5 pt-1">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-primary-foreground/20 px-3.5 py-1 text-[11px] tracking-wider text-primary-foreground/85 hover:border-gold-soft hover:text-gold-soft transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Collections */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-gold-soft font-medium">
              Collections
            </h4>
            <ul className="space-y-3 text-sm text-primary-foreground/75">
              <li>
                <Link
                  href="/products"
                  className="hover:text-gold-soft transition-colors"
                >
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link
                  href="/products?group=TOPS"
                  className="hover:text-gold-soft transition-colors"
                >
                  Ladies Tops
                </Link>
              </li>
              <li>
                <Link
                  href="/products?group=Mangalsutra"
                  className="hover:text-gold-soft transition-colors"
                >
                  Mangalsutras
                </Link>
              </li>
              <li>
                <Link
                  href="/products?group=WATCH"
                  className="hover:text-gold-soft transition-colors"
                >
                  Gold Watches
                </Link>
              </li>
              <li>
                <Link
                  href="/products?group=BRACELET"
                  className="hover:text-gold-soft transition-colors"
                >
                  Bracelets
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-gold-soft font-medium">
              Client Care
            </h4>
            <ul className="space-y-3 text-sm text-primary-foreground/75">
              <li>
                <Link
                  href="/about"
                  className="hover:text-gold-soft transition-colors"
                >
                  Our Heritage
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-gold-soft transition-colors"
                >
                  Private Concierge
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="hover:text-gold-soft transition-colors"
                >
                  Track Order
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="hover:text-gold-soft transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-gold-soft transition-colors"
                >
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit & Concierge */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-[11px] uppercase tracking-[0.22em] text-gold-soft font-medium">
              Visit the Atelier
            </h4>
            <ul className="space-y-3.5 text-[13px] text-primary-foreground/75">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-gold-soft shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  {company.company_address}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-gold-soft shrink-0" />
                <a
                  href={`tel:+${company.country_phone_code}${company.company_contact_number}`}
                  className="hover:text-gold-soft transition-colors"
                >
                  +{company.country_phone_code} {company.company_contact_number}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-gold-soft shrink-0" />
                <a
                  href={`mailto:${company.company_email}`}
                  className="hover:text-gold-soft transition-colors break-all"
                >
                  {company.company_email}
                </a>
              </li>
            </ul>
            {company.gst_number ? (
              <p className="text-[11px] font-mono text-primary-foreground/50 pt-1">
                GSTIN · {company.gst_number}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-primary-foreground/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-primary-foreground/60">
          <p>
            © {company.updated_at ? company.updated_at.slice(0, 4) : "2026"}{" "}
            {company.company_name}. All rights reserved.
          </p>
          <p className="tracking-[0.18em] uppercase text-[10px] text-primary-foreground/55">
            BIS Hallmarked Gold · Insured Pan-India Delivery
          </p>
        </div>
      </div>
    </footer>
  );
}
