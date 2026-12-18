import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { DomainError } from "@/lib/errors";
import { verifyPassword } from "@/lib/postgres";
import { nowUtcTimestamp, sqlAll, sqlExecute, sqlOne } from "@/lib/sql";
import { getAllDesigns } from "@/lib/services/designs";
import { getOrders } from "@/lib/services/orders";
import type {
  AdminDashboardStats,
  ContactMessage,
  Customer,
} from "@/lib/types";

export async function getCustomers(): Promise<Customer[]> {
  "use cache";
  cacheTag("customers", "orders");
  cacheLife("minutes");

  const rows = await sqlAll<
    Customer & { order_count: number | string; total_spent: number | string }
  >(
    `SELECT c.*,
      COUNT(o.id) as order_count,
      COALESCE(SUM(o.total_amount), 0) as total_spent
     FROM customers c
     LEFT JOIN orders o ON o.customer_id = c.id
     GROUP BY c.id
     ORDER BY c.created_at DESC`
  );
  return rows.map((r) => ({
    ...r,
    order_count: Number(r.order_count ?? 0),
    total_spent: Number(r.total_spent ?? 0),
  }));
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  "use cache";
  cacheTag("messages");
  cacheLife("minutes");

  return sqlAll<ContactMessage>(
    "SELECT * FROM contact_messages ORDER BY created_at DESC"
  );
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  "use cache";
  cacheTag("designs", "categories", "orders", "customers", "messages");
  cacheLife("minutes");

  const [
    designs,
    orders,
    customers,
    catRow,
    msgRow,
    newsRow,
    topRows,
  ] = await Promise.all([
    getAllDesigns(true),
    getOrders(),
    getCustomers(),
    sqlOne<{ c: number | string }>("SELECT COUNT(*) as c FROM categories"),
    sqlOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM contact_messages WHERE status = 'unread'"
    ),
    sqlOne<{ c: number | string }>(
      "SELECT COUNT(*) as c FROM newsletter_subscribers"
    ),
    sqlAll<{
      design_id: string;
      design_no: string;
      item_name: string;
      photo: string;
      units_ordered: number | string;
    }>(
      `SELECT design_id, design_no, item_name, photo, SUM(quantity) as units_ordered
       FROM order_items
       GROUP BY design_id, design_no, item_name, photo
       ORDER BY units_ordered DESC
       LIMIT 5`
    ),
  ]);

  const activeDesigns = designs.filter((d) => d.is_active);
  const lowStockItems = designs.filter((d) => d.stock_qty <= 3);
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((acc, o) => acc + Number(o.total_amount || 0), 0);

  return {
    totalDesigns: designs.length,
    activeDesigns: activeDesigns.length,
    lowStockDesigns: lowStockItems.length,
    totalCategories: Number(catRow?.c ?? 0),
    totalOrders: orders.length,
    pendingOrders,
    totalRevenue,
    totalCustomers: customers.length,
    unreadMessages: Number(msgRow?.c ?? 0),
    newsletterCount: Number(newsRow?.c ?? 0),
    recentOrders: orders.slice(0, 6),
    lowStockItems: lowStockItems.slice(0, 6),
    topOrderedDesigns: topRows.map((r) => ({
      ...r,
      units_ordered: Number(r.units_ordered ?? 0),
    })),
  };
}

export async function authenticateAdmin(
  email: string,
  password: string
): Promise<{ id: string; email: string; name: string; role: string } | null> {
  const admin = await sqlOne<{
    id: string;
    email: string;
    name: string;
    password_hash: string;
    role: string;
  }>(
    "SELECT id, email, name, password_hash, role FROM admin_users WHERE lower(email) = lower(?) LIMIT 1",
    [email.trim()]
  );

  if (!admin) return null;
  if (!verifyPassword(password, admin.password_hash)) return null;
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
  };
}

export async function subscribeNewsletterRecord(email: string): Promise<{
  alreadySubscribed: boolean;
}> {
  const normalized = email.trim().toLowerCase();
  const existing = await sqlOne<{ id: string }>(
    "SELECT id FROM newsletter_subscribers WHERE lower(email) = ? LIMIT 1",
    [normalized]
  );
  if (existing) {
    return { alreadySubscribed: true };
  }

  const inserted = await sqlOne<{ id: string }>(
    `INSERT INTO newsletter_subscribers (id, email, created_at)
     VALUES (?, ?, ?)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [crypto.randomUUID(), normalized, nowUtcTimestamp()]
  );
  return { alreadySubscribed: !inserted };
}

export async function createContactMessageRecord(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}): Promise<void> {
  await sqlExecute(
    `INSERT INTO contact_messages (id, name, email, phone, subject, message, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'unread', ?)`,
    [
      crypto.randomUUID(),
      input.name.trim(),
      input.email.trim(),
      input.phone?.trim() || null,
      input.subject.trim(),
      input.message.trim(),
      nowUtcTimestamp(),
    ]
  );
}

export async function updateContactMessageStatusRecord(
  id: string,
  status: "unread" | "read" | "replied"
): Promise<void> {
  const updated = await sqlOne<{ id: string }>(
    "UPDATE contact_messages SET status = ? WHERE id = ? RETURNING id",
    [status, id]
  );
  if (!updated) {
    throw new DomainError("Inquiry not found.");
  }
}
