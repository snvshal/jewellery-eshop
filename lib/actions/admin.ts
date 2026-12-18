"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import {
  ADMIN_ACCESS_ROLES,
  clearAdminSessionCookie,
  getAdminSession,
  hasAdminRole,
  isAllowedAdminRole,
  setAdminSessionCookie,
} from "@/lib/auth";
import { DomainError, getSafeErrorMessage } from "@/lib/errors";
import {
  adminLoginSchema,
  bulkInventoryUpdateSchema,
  categoryInputSchema,
  companySettingsSchema,
  designFlagToggleSchema,
  designInputSchema,
  inventoryUpdateSchema,
  messageStatusUpdateSchema,
  nonEmptyIdSchema,
  orderStatusUpdateSchema,
  positiveIntIdSchema,
} from "@/lib/validations";
import {
  authenticateAdmin,
  updateContactMessageStatusRecord,
} from "@/lib/services/admin";
import { updateCompanyRecord } from "@/lib/services/company";
import {
  createCategoryRecord,
  deleteCategoryRecord,
  updateCategoryRecord,
} from "@/lib/services/categories";
import {
  bulkUpdateInventoryRecords,
  createDesignRecord,
  deleteDesignRecord,
  toggleDesignFlagRecord,
  updateDesignInventoryRecord,
  updateDesignRecord,
  type DesignWriteInput,
} from "@/lib/services/designs";
import { updateOrderStatusRecord } from "@/lib/services/orders";
import type { OrderStatus, PaymentStatus } from "@/lib/types";

export type AdminActionResult<T = undefined> = {
  ok: boolean;
  message: string;
  data?: T;
};

async function requireAdmin(
  allowedRoles: readonly string[] = ADMIN_ACCESS_ROLES
) {
  const session = await getAdminSession();
  if (!session) {
    throw new DomainError("Unauthorized. Please sign in to the admin console.");
  }
  if (!hasAdminRole(session, allowedRoles)) {
    throw new DomainError("Forbidden. You do not have permission for this action.");
  }
  return session;
}

function getAdminActionErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof DomainError) {
    return err.message;
  }
  const pgErr = err as { code?: string };
  if (pgErr?.code === "23505") {
    return "A record with this unique code or slug already exists.";
  }
  console.error("Admin action failed:", err);
  return getSafeErrorMessage(err, fallback);
}

export async function adminLoginAction(input: {
  email: string;
  password: string;
}): Promise<AdminActionResult> {
  const parsed = adminLoginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid credentials.",
    };
  }

  try {
    const admin = await authenticateAdmin(
      parsed.data.email,
      parsed.data.password
    );
    if (!admin || !isAllowedAdminRole(admin.role)) {
      return {
        ok: false,
        message: "Invalid email or password.",
      };
    }

    await setAdminSessionCookie({
      adminId: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    return { ok: true, message: "Signed in successfully." };
  } catch (err) {
    console.error("Admin sign-in error:", err);
    return {
      ok: false,
      message: "Unable to complete sign-in right now. Please try again.",
    };
  }
}

export async function adminLogoutAction(): Promise<void> {
  await clearAdminSessionCookie();
  redirect("/admin/login");
}

export async function updateCompanySettingsAction(
  input: unknown
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = companySettingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid settings data.",
    };
  }

  try {
    await updateCompanyRecord({
      ...parsed.data,
      company_logo: parsed.data.company_logo || null,
      whatsapp_url: parsed.data.whatsapp_url || null,
      facebook_url: parsed.data.facebook_url || null,
      instagram_url: parsed.data.instagram_url || null,
      linkedin_url: parsed.data.linkedin_url || null,
      youtube_url: parsed.data.youtube_url || null,
      gst_number: parsed.data.gst_number || null,
    });
    updateTag("company");
    return { ok: true, message: "Store settings saved." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Could not save store settings."),
    };
  }
}

export async function createCategoryAction(
  input: unknown
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid category data.",
    };
  }
  try {
    await createCategoryRecord(parsed.data);
    updateTag("categories");
    updateTag("designs");
    return { ok: true, message: "Category created." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Could not create category."),
    };
  }
}

export async function updateCategoryAction(
  id: number,
  input: unknown
): Promise<AdminActionResult> {
  await requireAdmin();
  const idParsed = positiveIntIdSchema.safeParse(id);
  if (!idParsed.success) {
    return {
      ok: false,
      message: idParsed.error.issues[0]?.message || "Invalid category id.",
    };
  }
  const parsed = categoryInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid category data.",
    };
  }
  try {
    await updateCategoryRecord(idParsed.data, parsed.data);
    updateTag("categories");
    updateTag("designs");
    return { ok: true, message: "Category updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Could not update category."),
    };
  }
}

export async function deleteCategoryAction(
  id: number
): Promise<AdminActionResult> {
  await requireAdmin();
  const idParsed = positiveIntIdSchema.safeParse(id);
  if (!idParsed.success) {
    return {
      ok: false,
      message: idParsed.error.issues[0]?.message || "Invalid category id.",
    };
  }
  try {
    await deleteCategoryRecord(idParsed.data);
    updateTag("categories");
    updateTag("designs");
    return { ok: true, message: "Category deleted." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Could not delete category."),
    };
  }
}

function parseExtraPhotos(text?: string): string[] {
  if (!text) return [];
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter((s) => s.startsWith("http://") || s.startsWith("https://"));
}

function mapParsedDesignInput(
  data: ReturnType<typeof designInputSchema.parse>
): DesignWriteInput {
  return {
    design_no: data.design_no,
    item_name: data.item_name,
    item_group_name: data.item_group_name,
    category_id: data.category_id ?? null,
    photo: data.photo,
    icon_photo_url: data.icon_photo_url,
    extra_photos: parseExtraPhotos(data.extra_photos_text),
    gross_weight: data.gross_weight,
    less_weight: data.less_weight,
    carat_weight: data.carat_weight,
    net_weight: data.net_weight,
    purity_name: data.purity_name,
    purity: data.purity,
    sale_rate: data.sale_rate,
    metal_type: data.metal_type,
    description: data.description,
    stock_qty: data.stock_qty,
    sku: data.sku,
    is_featured: data.is_featured,
    is_active: data.is_active,
  };
}

export async function createDesignAction(
  input: unknown
): Promise<AdminActionResult<{ id: string }>> {
  await requireAdmin();
  const parsed = designInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid product details.",
    };
  }

  try {
    const created = await createDesignRecord(mapParsedDesignInput(parsed.data));
    updateTag("designs");
    updateTag("categories");
    return {
      ok: true,
      message: `Product ${created.design_no} added to catalogue.`,
      data: { id: created.id },
    };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Failed to create product."),
    };
  }
}

export async function updateDesignAction(
  id: string,
  input: unknown
): Promise<AdminActionResult> {
  await requireAdmin();
  const idParsed = nonEmptyIdSchema.safeParse(id);
  if (!idParsed.success) {
    return {
      ok: false,
      message: idParsed.error.issues[0]?.message || "Invalid product id.",
    };
  }
  const parsed = designInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid product details.",
    };
  }

  try {
    await updateDesignRecord(idParsed.data, mapParsedDesignInput(parsed.data));
    updateTag("designs");
    updateTag("categories");
    return { ok: true, message: "Product updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Failed to update product."),
    };
  }
}

export async function deleteDesignAction(
  id: string
): Promise<AdminActionResult> {
  await requireAdmin();
  const idParsed = nonEmptyIdSchema.safeParse(id);
  if (!idParsed.success) {
    return {
      ok: false,
      message: idParsed.error.issues[0]?.message || "Invalid product id.",
    };
  }
  try {
    await deleteDesignRecord(idParsed.data);
    updateTag("designs");
    updateTag("categories");
    return { ok: true, message: "Product deleted." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Failed to delete product."),
    };
  }
}

export async function toggleDesignFlagAction(
  id: string,
  field: "is_active" | "is_featured",
  value: boolean
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = designFlagToggleSchema.safeParse({ id, field, value });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid product flag update.",
    };
  }
  try {
    await toggleDesignFlagRecord(
      parsed.data.id,
      parsed.data.field,
      parsed.data.value
    );
    updateTag("designs");
    updateTag("categories");
    return { ok: true, message: "Product visibility updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(
        err,
        "Failed to update product visibility."
      ),
    };
  }
}

export async function updateInventoryAction(
  id: string,
  stockQty: number,
  saleRate?: string | null
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = inventoryUpdateSchema.safeParse({ id, stockQty, saleRate });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message || "Invalid inventory update.",
    };
  }
  try {
    await updateDesignInventoryRecord(
      parsed.data.id,
      parsed.data.stockQty,
      parsed.data.saleRate
    );
    updateTag("designs");
    return { ok: true, message: "Inventory updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Failed to update inventory."),
    };
  }
}

export async function bulkUpdateInventoryAction(
  updates: Array<{ id: string; stockQty: number; saleRate: string | null }>
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = bulkInventoryUpdateSchema.safeParse(updates);
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message || "Invalid bulk inventory payload.",
    };
  }
  try {
    await bulkUpdateInventoryRecords(parsed.data);
    updateTag("designs");
    return {
      ok: true,
      message: `Updated ${parsed.data.length} inventory item(s).`,
    };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(
        err,
        "Failed to update bulk inventory."
      ),
    };
  }
}

export async function updateOrderStatusAction(
  id: string,
  status: OrderStatus,
  paymentStatus?: PaymentStatus
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = orderStatusUpdateSchema.safeParse({
    id,
    status,
    paymentStatus,
  });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message || "Invalid order status update.",
    };
  }
  try {
    await updateOrderStatusRecord(
      parsed.data.id,
      parsed.data.status,
      parsed.data.paymentStatus
    );
    updateTag("orders");
    updateTag("customers");
    return { ok: true, message: "Order status updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(err, "Failed to update order status."),
    };
  }
}

export async function updateMessageStatusAction(
  id: string,
  status: "unread" | "read" | "replied"
): Promise<AdminActionResult> {
  await requireAdmin();
  const parsed = messageStatusUpdateSchema.safeParse({ id, status });
  if (!parsed.success) {
    return {
      ok: false,
      message:
        parsed.error.issues[0]?.message || "Invalid inquiry status update.",
    };
  }
  try {
    await updateContactMessageStatusRecord(parsed.data.id, parsed.data.status);
    updateTag("messages");
    return { ok: true, message: "Inquiry status updated." };
  } catch (err) {
    return {
      ok: false,
      message: getAdminActionErrorMessage(
        err,
        "Failed to update inquiry status."
      ),
    };
  }
}
