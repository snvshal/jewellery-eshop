import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCategories } from "@/lib/services/categories";
import { DesignForm } from "@/components/admin/design-form";

export default async function AdminNewProductPage() {
  const categories = await getCategories(true);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
        </Link>
        <h1 className="text-2xl font-semibold text-foreground">
          Add New Product
        </h1>
      </div>

      <DesignForm categories={categories} />
    </div>
  );
}
