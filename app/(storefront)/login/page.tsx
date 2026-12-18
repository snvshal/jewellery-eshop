import crypto from "node:crypto";
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/auth";
import { CustomerLoginForm } from "@/components/storefront/customer-login-form";

export const metadata: Metadata = {
  title: "Client Sign In",
  description: "Verify your email to view orders and complete checkout.",
};

function sanitizeNextPath(raw?: string): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/account";
  }
  return raw;
}

async function LoginGate({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const safeNext = sanitizeNextPath(next);
  const session = await getCustomerSession();
  if (session) {
    redirect(safeNext);
  }

  return <CustomerLoginForm key={crypto.randomUUID()} nextPath={safeNext} />;
}

export default function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 sm:px-6 py-16 sm:py-20">
      <Suspense
        fallback={
          <div className="border border-border bg-card p-10 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Loading verification...
          </div>
        }
      >
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
