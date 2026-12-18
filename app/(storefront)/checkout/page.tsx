import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/auth";
import { getCustomerProfileByEmail } from "@/lib/services/customers";
import { CheckoutForm } from "@/components/storefront/checkout-form";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your insured fine jewellery acquisition.",
};

async function CheckoutGate() {
  const session = await getCustomerSession();
  if (!session) {
    redirect("/login?next=/checkout");
  }

  const profile = await getCustomerProfileByEmail(session.email);

  return (
    <CheckoutForm verifiedEmail={session.email} initialProfile={profile} />
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Preparing checkout...
        </div>
      }
    >
      <CheckoutGate />
    </Suspense>
  );
}
