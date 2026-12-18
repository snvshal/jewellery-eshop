import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { DomainError } from "@/lib/errors";
import {
  calculateGstMinor,
  minorUnitsToNumber,
  parseMoneyToMinorUnits,
} from "@/lib/pricing";
import {
  nowUtcTimestamp,
  sqlAll,
  sqlBatch,
  sqlOne,
} from "@/lib/sql";
import type { SqlParam } from "@/lib/sql";
import type {
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
} from "@/lib/types";

type RawOrderRow = Omit<Order, "items">;
type RawOrderItemRow = Omit<OrderItem, "is_quote_only"> & {
  is_quote_only: number;
};

async function attachItems(rows: RawOrderRow[]): Promise<Order[]> {
  if (rows.length === 0) return [];
  const orderIds = rows.map((r) => r.id);
  const placeholders = orderIds.map(() => "?").join(", ");
  const items = await sqlAll<RawOrderItemRow>(
    `SELECT * FROM order_items WHERE order_id IN (${placeholders})`,
    orderIds
  );
  const byOrder = new Map<string, OrderItem[]>();
  for (const item of items) {
    const mapped: OrderItem = {
      ...item,
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
      is_quote_only: Boolean(item.is_quote_only),
    };
    const arr = byOrder.get(item.order_id);
    if (arr) {
      arr.push(mapped);
    } else {
      byOrder.set(item.order_id, [mapped]);
    }
  }
  return rows.map((row) => ({
    ...row,
    subtotal: Number(row.subtotal),
    tax_amount: Number(row.tax_amount),
    total_amount: Number(row.total_amount),
    items: byOrder.get(row.id) ?? [],
  }));
}

export async function getOrders(): Promise<Order[]> {
  "use cache";
  cacheTag("orders");
  cacheLife("minutes");

  const rows = await sqlAll<RawOrderRow>(
    "SELECT * FROM orders ORDER BY created_at DESC"
  );
  return attachItems(rows);
}

export async function getOrdersByCustomerEmail(
  email: string
): Promise<Order[]> {
  "use cache";
  cacheTag("orders");
  cacheLife("minutes");

  const rows = await sqlAll<RawOrderRow>(
    "SELECT * FROM orders WHERE lower(customer_email) = lower(?) ORDER BY created_at DESC",
    [email.trim()]
  );
  return attachItems(rows);
}

export async function createOrderRecord(input: {
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: string;
  notes?: string;
  items: Array<{
    design_id: string;
    quantity: number;
  }>;
}): Promise<Order> {
  const orderId = crypto.randomUUID();
  const orderNumber = `RL-${new Date().getFullYear()}-${crypto.randomInt(
    10000,
    99999
  )}`;
  const now = nowUtcTimestamp();

  const existingCustomer = await sqlOne<{ id: string }>(
    "SELECT id FROM customers WHERE lower(email) = lower(?)",
    [input.customer_email.trim()]
  );

  const statements: Array<{ query: string; params: SqlParam[] }> = [];
  let customerId: string;

  if (existingCustomer) {
    customerId = existingCustomer.id;
    statements.push({
      query: `UPDATE customers
              SET name = ?, phone = ?, address = ?, city = ?, state = ?, pincode = ?
              WHERE id = ?`,
      params: [
        input.customer_name.trim(),
        input.customer_phone.trim(),
        input.shipping_address.trim(),
        input.city.trim(),
        input.state.trim(),
        input.pincode.trim(),
        customerId,
      ],
    });
  } else {
    customerId = crypto.randomUUID();
    statements.push({
      query: `INSERT INTO customers (id, name, email, phone, address, city, state, pincode, created_at)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [
        customerId,
        input.customer_name.trim(),
        input.customer_email.trim().toLowerCase(),
        input.customer_phone.trim(),
        input.shipping_address.trim(),
        input.city.trim(),
        input.state.trim(),
        input.pincode.trim(),
        now,
      ],
    });
  }

  let subtotalMinor = BigInt(0);

  const preparedItems: Array<{
    id: string;
    design_id: string;
    design_no: string;
    item_name: string;
    photo: string;
    quantity: number;
    unit_price: number;
    net_weight: string;
    purity_name: string | null;
    is_quote_only: number;
    next_stock: number;
  }> = [];

  for (const line of input.items) {
    const design = await sqlOne<{
      id: string;
      design_no: string;
      item_name: string;
      photo: string;
      sale_rate: string | null;
      net_weight: string;
      purity_name: string | null;
      stock_qty: number | string;
      is_active: number | string;
    }>(
      "SELECT id, design_no, item_name, photo, sale_rate, net_weight, purity_name, stock_qty, is_active FROM designs WHERE id = ? LIMIT 1",
      [line.design_id]
    );
    if (!design || !Number(design.is_active)) {
      throw new DomainError(
        "One or more pieces in your bag are no longer available."
      );
    }
    const qty = Math.max(1, Math.floor(line.quantity));
    const unitMinor = parseMoneyToMinorUnits(design.sale_rate);
    const isQuote = unitMinor <= BigInt(0);
    if (!isQuote) {
      subtotalMinor += unitMinor * BigInt(qty);
    }

    preparedItems.push({
      id: crypto.randomUUID(),
      design_id: design.id,
      design_no: design.design_no,
      item_name: design.item_name,
      photo: design.photo,
      quantity: qty,
      unit_price: isQuote ? 0 : minorUnitsToNumber(unitMinor),
      net_weight: design.net_weight,
      purity_name: design.purity_name,
      is_quote_only: isQuote ? 1 : 0,
      next_stock: Math.max(0, Number(design.stock_qty ?? 0) - qty),
    });
  }

  const taxMinor = calculateGstMinor(subtotalMinor);
  const subtotal = minorUnitsToNumber(subtotalMinor);
  const taxAmount = minorUnitsToNumber(taxMinor);
  const totalAmount = minorUnitsToNumber(subtotalMinor + taxMinor);
  const paymentStatus: PaymentStatus = "pending";

  statements.push({
    query: `INSERT INTO orders (
      id, order_number, customer_id, customer_name, customer_email, customer_phone,
      shipping_address, city, state, pincode, status, payment_method, payment_status,
      subtotal, tax_amount, total_amount, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?)`,
    params: [
      orderId,
      orderNumber,
      customerId,
      input.customer_name.trim(),
      input.customer_email.trim().toLowerCase(),
      input.customer_phone.trim(),
      input.shipping_address.trim(),
      input.city.trim(),
      input.state.trim(),
      input.pincode.trim(),
      input.payment_method,
      paymentStatus,
      subtotal,
      taxAmount,
      totalAmount,
      input.notes?.trim() || null,
      now,
      now,
    ],
  });

  for (const item of preparedItems) {
    statements.push({
      query: `INSERT INTO order_items (
        id, order_id, design_id, design_no, item_name, photo, quantity,
        unit_price, net_weight, purity_name, is_quote_only
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params: [
        item.id,
        orderId,
        item.design_id,
        item.design_no,
        item.item_name,
        item.photo,
        item.quantity,
        item.unit_price,
        item.net_weight,
        item.purity_name,
        item.is_quote_only,
      ],
    });
    statements.push({
      query: "UPDATE designs SET stock_qty = ?, updated_at = ? WHERE id = ?",
      params: [item.next_stock, now, item.design_id],
    });
  }

  await sqlBatch(statements);

  const row = await sqlOne<RawOrderRow>(
    "SELECT * FROM orders WHERE id = ? LIMIT 1",
    [orderId]
  );
  if (!row) {
    throw new Error("Order not found after creation.");
  }
  const attached = await attachItems([row]);
  return attached[0];
}

export async function updateOrderStatusRecord(
  id: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
): Promise<void> {
  const now = nowUtcTimestamp();
  const updated = paymentStatus
    ? await sqlOne<{ id: string }>(
        "UPDATE orders SET status = ?, payment_status = ?, updated_at = ? WHERE id = ? RETURNING id",
        [status, paymentStatus, now, id]
      )
    : await sqlOne<{ id: string }>(
        "UPDATE orders SET status = ?, updated_at = ? WHERE id = ? RETURNING id",
        [status, now, id]
      );

  if (!updated) {
    throw new DomainError("Order not found.");
  }
}
