import { getCompany } from "@/lib/services/company";
import { SettingsForm } from "@/components/admin/settings-form";

export default async function AdminSettingsPage() {
  const company = await getCompany();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Store Settings
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Changes saved here immediately update the customer storefront header,
          announcement bar, and footer.
        </p>
      </div>

      <SettingsForm company={company} />
    </div>
  );
}
