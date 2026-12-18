import { getAllDesigns } from "@/lib/services/designs";
import { InventoryManager } from "@/components/admin/inventory-manager";

export default async function AdminInventoryPage() {
  const designs = await getAllDesigns(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Inventory &amp; Rate Control
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Adjust vault stock counts or assign live sale rates across your
          catalogue.
        </p>
      </div>

      <InventoryManager designs={designs} />
    </div>
  );
}
