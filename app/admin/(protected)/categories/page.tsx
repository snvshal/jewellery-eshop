import { getCategories } from "@/lib/services/categories";
import { CategoriesManager } from "@/components/admin/categories-manager";

export default async function AdminCategoriesPage() {
  const categories = await getCategories(true);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Category Management
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Organize storefront departments and featured homepage categories.
        </p>
      </div>

      <CategoriesManager categories={categories} />
    </div>
  );
}
