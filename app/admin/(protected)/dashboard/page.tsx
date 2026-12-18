import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  Gem,
  IndianRupee,
  ShoppingCart,
  Users,
} from "lucide-react";
import { getAdminDashboardStats } from "@/lib/services/admin";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  const kpis = [
    {
      label: "Total Products",
      value: stats.totalDesigns,
      sub: `${stats.activeDesigns} active · ${stats.totalCategories} categories`,
      icon: Gem,
      href: "/admin/products",
    },
    {
      label: "Recorded Orders",
      value: stats.totalOrders,
      sub: `${stats.pendingOrders} awaiting confirmation`,
      icon: ShoppingCart,
      href: "/admin/orders",
    },
    {
      label: "Order Revenue",
      value: formatCurrency(stats.totalRevenue),
      sub: "Excludes cancelled orders",
      icon: IndianRupee,
      href: "/admin/orders",
    },
    {
      label: "Low Stock Alerts",
      value: stats.lowStockDesigns,
      sub: "Products with <= 3 units",
      icon: Boxes,
      href: "/admin/inventory",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Store Overview
          </h1>
          <p className="text-sm text-muted-foreground text-pretty">
            Live operational metrics across your catalogue, inventory, and client
            orders.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5">
            <Users className="h-3.5 w-3.5 text-foreground/70" />
            {stats.totalCustomers} Customers
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5">
            {stats.newsletterCount} Newsletter Subscribers
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className="rounded-lg border border-border bg-card p-5 hover:border-input transition-colors space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {kpi.label}
                </span>
                <Icon className="h-4 w-4 text-gold" />
              </div>
              <p className="text-2xl font-semibold text-foreground">
                {kpi.value}
              </p>
              <p className="text-xs text-muted-foreground">{kpi.sub}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-foreground">
              Recent Orders
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border/60">
            {stats.recentOrders.map((order) => (
              <div
                key={order.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <p className="font-mono text-xs font-semibold text-foreground">
                    {order.order_number}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {order.customer_name} · {formatDate(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="outline">{order.status}</Badge>
                  <span className="font-medium text-foreground text-xs">
                    {order.total_amount > 0
                      ? formatCurrency(order.total_amount)
                      : "Quote"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="lg:col-span-5 rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-gold" />
              <h2 className="text-sm font-semibold text-foreground">
                Low Stock Items
              </h2>
            </div>
            <Link
              href="/admin/inventory"
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
            >
              Manage <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="divide-y divide-border/60">
            {stats.lowStockItems.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative h-10 w-10 rounded overflow-hidden border border-border shrink-0">
                    <Image
                      src={item.photo}
                      alt={item.item_name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">
                      {item.item_name}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground">
                      {item.design_no}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={item.stock_qty === 0 ? "danger" : "warning"}
                >
                  {item.stock_qty} left
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
