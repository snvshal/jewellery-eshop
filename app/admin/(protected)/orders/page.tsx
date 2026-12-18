import { getOrders } from "@/lib/services/orders";
import { OrdersManager } from "@/components/admin/orders-manager";

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          Order Management
        </h1>
        <p className="text-sm text-muted-foreground text-pretty">
          Track bespoke quote requests, confirmed acquisitions, and payment
          status.
        </p>
      </div>

      <OrdersManager orders={orders} />
    </div>
  );
}
