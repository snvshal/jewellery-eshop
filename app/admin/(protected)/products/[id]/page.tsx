import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCategories } from "@/lib/services/categories";
import { getDesignById } from "@/lib/services/designs";
import { DesignForm } from "@/components/admin/design-form";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [design, categories] = await Promise.all([
    getDesignById(id),
    getCategories(true),
  ]);

  if (!design) {
    notFound();
  }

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
          Edit Product · {design.design_no}
        </h1>
      </div>

      <DesignForm categories={categories} initialDesign={design} />
    </div>
  );
}
