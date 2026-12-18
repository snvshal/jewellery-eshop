import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/auth";
import { getCompany } from "@/lib/services/company";
import { getCustomerProfileByEmail } from "@/lib/services/customers";
import { getOrdersByCustomerEmail } from "@/lib/services/orders";
import { AccountView } from "@/components/storefront/account-view";

export const metadata: Metadata = {
  title: "My Account",
  description: "View your verified orders, quotes, and saved details.",
};

async function AccountGate() {
  const session = await getCustomerSession();
  if (!session) {
    redirect("/login?next=/account");
  }

  const [company, profile, orders] = await Promise.all([
    getCompany(),
    getCustomerProfileByEmail(session.email),
    getOrdersByCustomerEmail(session.email),
  ]);

  return (
    <AccountView
      email={session.email}
      profile={profile}
      orders={orders}
      currencySymbol={company.currency_symbol}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Loading account...
        </div>
      }
    >
      <AccountGate />
    </Suspense>
  );
}
