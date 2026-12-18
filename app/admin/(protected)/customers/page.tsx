import { getContactMessages, getCustomers } from "@/lib/services/admin";
import { CustomersView } from "@/components/admin/customers-view";

export default async function AdminCustomersPage() {
  const [customers, messages] = await Promise.all([
    getCustomers(),
    getContactMessages(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Customers &amp; Inquiries
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Client profiles generated from checkout orders and storefront
          concierge messages.
        </p>
      </div>

      <CustomersView customers={customers} messages={messages} />
    </div>
  );
}
