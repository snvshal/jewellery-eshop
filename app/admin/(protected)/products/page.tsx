import { getAllDesigns } from "@/lib/services/designs";
import { ProductsTable } from "@/components/admin/products-table";

export default async function AdminProductsPage() {
  const designs = await getAllDesigns(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Products</h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Manage product details, pricing, purity, weights, and gallery images.
        </p>
      </div>

      <ProductsTable designs={designs} />
    </div>
  );
}
