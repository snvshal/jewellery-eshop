import { Suspense } from "react";
import { getCompany } from "@/lib/services/company";
import { StorefrontHeader } from "@/components/storefront/storefront-header";
import { StorefrontFooter } from "@/components/storefront/storefront-footer";
import { QuickViewModal } from "@/components/storefront/quick-view-modal";
import { CartDrawer } from "@/components/storefront/cart-drawer";
import { StorefrontConfigProvider } from "@/components/storefront/storefront-config-provider";

async function StorefrontChrome({ children }: { children: React.ReactNode }) {
  const company = await getCompany();

  return (
    <StorefrontConfigProvider currencySymbol={company.currency_symbol}>
      <div
        data-theme={company.theme_preset}
        className="min-h-screen flex flex-col bg-background text-foreground"
      >
        <StorefrontHeader company={company} />
        <main className="flex-1">{children}</main>
        <StorefrontFooter company={company} />
        <QuickViewModal />
        <CartDrawer />
      </div>
    </StorefrontConfigProvider>
  );
}

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-background text-xs uppercase tracking-[0.25em] text-gold-deep">
          Raj Laxmi Atelier
        </div>
      }
    >
      <StorefrontChrome>{children}</StorefrontChrome>
    </Suspense>
  );
}
