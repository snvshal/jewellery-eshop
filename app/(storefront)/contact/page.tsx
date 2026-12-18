import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCompany } from "@/lib/services/company";
import { ContactForm } from "@/components/storefront/contact-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Concierge & Contact",
  description:
    "Reach Raj Laxmi's Surat jewellery atelier for bespoke quotes, appointments, and purity inquiries.",
};

export default async function ContactPage() {
  const company = await getCompany();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="space-y-3 max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
          Private Client Concierge
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal text-foreground">
          Contact {company.company_name}
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed text-pretty">
          Request custom gold-rate quotations, book a private viewing at our
          Adajan showroom, or inquire about bespoke bridal commissions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-border bg-card p-8 space-y-6">
            <h2 className="font-serif text-2xl text-foreground">
              Surat Showroom Details
            </h2>

            <div className="space-y-5 text-sm text-foreground/85">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    Address
                  </p>
                  <p className="mt-1 leading-relaxed text-pretty">
                    {company.company_address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    Telephone
                  </p>
                  <a
                    href={`tel:+${company.country_phone_code}${company.company_contact_number}`}
                    className="mt-1 block hover:text-gold-deep"
                  >
                    +{company.country_phone_code}{" "}
                    {company.company_contact_number}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                    Email
                  </p>
                  <a
                    href={`mailto:${company.company_email}`}
                    className="mt-1 block hover:text-gold-deep"
                  >
                    {company.company_email}
                  </a>
                </div>
              </div>
            </div>

            {company.whatsapp_url ? (
              <Button
                asChild
                variant="outline"
                className="w-full text-xs uppercase tracking-[0.18em]"
              >
                <a
                  href={company.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4 text-gold-deep" />
                  Chat on WhatsApp
                </a>
              </Button>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-7 border border-border bg-card p-8">
          <h2 className="font-serif text-2xl text-foreground mb-6">
            Send an Inquiry
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
