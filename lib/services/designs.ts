import crypto from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { DomainError } from "@/lib/errors";
import { nowUtcTimestamp, sqlAll, sqlBatch, sqlExecute, sqlOne } from "@/lib/sql";
import { slugify } from "@/lib/utils";
import type {
  Design,
  DesignFilterParams,
  LessWeightItem,
  PaginatedDesigns,
} from "@/lib/types";

type RawDesignRow = {
  id: string;
  design_no: string;
  slug: string;
  photo: string;
  icon_photo_url: string | null;
  attributes: string | null;
  gross_weight: string;
  less_weight: string;
  carat_weight: string;
  net_weight: string;
  less_weight_item: string;
  created_at: string;
  purity_name: string | null;
  purity: string | null;
  sale_rate: string | null;
  item_name: string;
  item_group_name: string;
  extra_photos: string;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  description: string | null;
  metal_type: string | null;
  stock_qty: number | string;
  sku: string | null;
  is_featured: number;
  is_active: number;
  updated_at: string;
};

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function mapDesign(row: RawDesignRow): Design {
  const extraPhotos = safeParseJson<string[]>(row.extra_photos, []);
  const lessWeightItems = safeParseJson<LessWeightItem[]>(
    row.less_weight_item,
    []
  );
  const parsedRate =
    row.sale_rate !== null && row.sale_rate !== ""
      ? Number.parseFloat(row.sale_rate)
      : null;

  return {
    id: row.id,
    design_no: row.design_no,
    slug: row.slug,
    photo: row.photo,
    icon_photo_url: row.icon_photo_url,
    attributes: row.attributes,
    gross_weight: row.gross_weight,
    less_weight: row.less_weight,
    carat_weight: row.carat_weight,
    net_weight: row.net_weight,
    less_weight_item: lessWeightItems,
    less_weight_item_raw: row.less_weight_item,
    created_at: row.created_at,
    purity_name: row.purity_name,
    purity: row.purity,
    sale_rate: row.sale_rate,
    sale_rate_number:
      parsedRate !== null && Number.isFinite(parsedRate) ? parsedRate : null,
    item_name: row.item_name,
    item_group_name: row.item_group_name,
    extra_photos: extraPhotos,
    category_id: row.category_id !== null ? Number(row.category_id) : null,
    category_name: row.category_name,
    category_slug: row.category_slug,
    description: row.description,
    metal_type: row.metal_type || "Yellow Gold",
    stock_qty: Number(row.stock_qty ?? 0),
    sku: row.sku,
    is_featured: Boolean(row.is_featured),
    is_active: Boolean(row.is_active),
    updated_at: row.updated_at,
  };
}

const DESIGN_SELECT = `
  SELECT d.*, c.name as category_name, c.slug as category_slug
  FROM designs d
  LEFT JOIN categories c ON c.id = d.category_id
`;

export async function getAllDesigns(includeInactive = false): Promise<Design[]> {
  "use cache";
  cacheTag("designs");
  cacheLife("hours");

  const where = includeInactive ? "" : "WHERE d.is_active = 1";
  const rows = await sqlAll<RawDesignRow>(
    `${DESIGN_SELECT} ${where} ORDER BY d.created_at DESC`
  );

  return rows.map(mapDesign);
}

export async function getTopOrderedDesignIds(limit = 5): Promise<string[]> {
  "use cache";
  cacheTag("orders", "designs");
  cacheLife("minutes");

  const safeLimit = Math.max(1, Math.min(20, Math.floor(limit)));
  const rows = await sqlAll<{ design_id: string }>(
    `SELECT oi.design_id
     FROM order_items oi
     INNER JOIN designs d ON d.id = oi.design_id
     WHERE d.is_active = 1
     GROUP BY oi.design_id
     ORDER BY SUM(oi.quantity) DESC
     LIMIT ?`,
    [safeLimit]
  );

  return rows.map((r) => r.design_id);
}

export async function getDesigns(
  params: DesignFilterParams = {}
): Promise<PaginatedDesigns> {
  const all = await getAllDesigns(Boolean(params.includeInactive));

  let filtered = all;

  if (params.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    filtered = filtered.filter(
      (d) =>
        d.design_no.toLowerCase().includes(q) ||
        d.item_name.toLowerCase().includes(q) ||
        d.item_group_name.toLowerCase().includes(q) ||
        (d.category_name?.toLowerCase().includes(q) ?? false) ||
        (d.purity_name?.toLowerCase().includes(q) ?? false) ||
        (d.description?.toLowerCase().includes(q) ?? false)
    );
  }

  if (params.categorySlug) {
    filtered = filtered.filter((d) => d.category_slug === params.categorySlug);
  }

  if (params.categoryId) {
    filtered = filtered.filter((d) => d.category_id === params.categoryId);
  }

  if (params.itemGroup) {
    const group = params.itemGroup.toLowerCase();
    filtered = filtered.filter(
      (d) => d.item_group_name.toLowerCase() === group
    );
  }

  if (params.purity) {
    const p = params.purity.toLowerCase();
    filtered = filtered.filter(
      (d) => (d.purity_name?.toLowerCase() ?? "") === p
    );
  }

  if (params.metalType) {
    const m = params.metalType.toLowerCase();
    filtered = filtered.filter((d) => d.metal_type.toLowerCase() === m);
  }

  if (params.pricedOnly) {
    filtered = filtered.filter((d) => d.sale_rate_number !== null);
  }

  if (params.minPrice !== undefined && Number.isFinite(params.minPrice)) {
    filtered = filtered.filter(
      (d) =>
        d.sale_rate_number !== null &&
        d.sale_rate_number >= (params.minPrice as number)
    );
  }

  if (params.maxPrice !== undefined && Number.isFinite(params.maxPrice)) {
    filtered = filtered.filter(
      (d) =>
        d.sale_rate_number !== null &&
        d.sale_rate_number <= (params.maxPrice as number)
    );
  }

  if (params.minWeight !== undefined && Number.isFinite(params.minWeight)) {
    filtered = filtered.filter(
      (d) => Number.parseFloat(d.net_weight) >= (params.minWeight as number)
    );
  }

  if (params.maxWeight !== undefined && Number.isFinite(params.maxWeight)) {
    filtered = filtered.filter(
      (d) => Number.parseFloat(d.net_weight) <= (params.maxWeight as number)
    );
  }

  if (params.featuredOnly) {
    filtered = filtered.filter((d) => d.is_featured);
  }

  const sort = params.sort || "newest";
  filtered = [...filtered].sort((a, b) => {
    switch (sort) {
      case "price_asc": {
        if (a.sale_rate_number === null && b.sale_rate_number === null) return 0;
        if (a.sale_rate_number === null) return 1;
        if (b.sale_rate_number === null) return -1;
        return a.sale_rate_number - b.sale_rate_number;
      }
      case "price_desc": {
        if (a.sale_rate_number === null && b.sale_rate_number === null) return 0;
        if (a.sale_rate_number === null) return 1;
        if (b.sale_rate_number === null) return -1;
        return b.sale_rate_number - a.sale_rate_number;
      }
      case "weight_asc":
        return (
          Number.parseFloat(a.net_weight) - Number.parseFloat(b.net_weight)
        );
      case "weight_desc":
        return (
          Number.parseFloat(b.net_weight) - Number.parseFloat(a.net_weight)
        );
      case "name_asc":
        return a.item_name.localeCompare(b.item_name);
      case "newest":
      default:
        return b.created_at.localeCompare(a.created_at);
    }
  });

  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.max(1, params.perPage ?? 24);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const offset = (page - 1) * perPage;
  const items = filtered.slice(offset, offset + perPage);

  return {
    items,
    total,
    page,
    perPage,
    totalPages,
  };
}

export async function getDesignById(id: string): Promise<Design | null> {
  "use cache";
  cacheTag("designs");
  cacheLife("hours");

  const row = await sqlOne<RawDesignRow>(
    `${DESIGN_SELECT} WHERE d.id = ? LIMIT 1`,
    [id]
  );
  return row ? mapDesign(row) : null;
}

export async function getDesignBySlug(slug: string): Promise<Design | null> {
  "use cache";
  cacheTag("designs");
  cacheLife("hours");

  const row = await sqlOne<RawDesignRow>(
    `${DESIGN_SELECT} WHERE d.slug = ? OR d.id = ? LIMIT 1`,
    [slug, slug]
  );
  return row ? mapDesign(row) : null;
}

export async function getDesignsByCategory(
  categorySlug: string
): Promise<Design[]> {
  const result = await getDesigns({ categorySlug, perPage: 100 });
  return result.items;
}

export async function searchDesigns(query: string): Promise<Design[]> {
  const result = await getDesigns({ search: query, perPage: 100 });
  return result.items;
}

export async function getFilterMetadata(): Promise<{
  itemGroups: string[];
  purities: string[];
  metalTypes: string[];
}> {
  const all = await getAllDesigns(false);
  const itemGroups = Array.from(
    new Set(all.map((d) => d.item_group_name).filter(Boolean))
  ).sort();
  const purities = Array.from(
    new Set(all.map((d) => d.purity_name).filter((v): v is string => Boolean(v)))
  ).sort();
  const metalTypes = Array.from(
    new Set(all.map((d) => d.metal_type).filter(Boolean))
  ).sort();
  return { itemGroups, purities, metalTypes };
}

export type DesignWriteInput = {
  design_no: string;
  item_name: string;
  item_group_name: string;
  category_id: number | null;
  photo: string;
  icon_photo_url?: string | null;
  extra_photos?: string[];
  gross_weight: string;
  less_weight: string;
  carat_weight: string;
  net_weight: string;
  purity_name?: string | null;
  purity?: string | null;
  sale_rate?: string | null;
  metal_type: string;
  description?: string | null;
  stock_qty: number;
  sku?: string | null;
  is_featured: boolean;
  is_active: boolean;
};

export async function createDesignRecord(
  input: DesignWriteInput
): Promise<Design> {
  const id = crypto.randomUUID();
  const baseSlug = slugify(`${input.design_no}-${input.item_name}`);
  const existing = await sqlOne<{ id: string }>(
    "SELECT id FROM designs WHERE slug = ?",
    [baseSlug]
  );
  const slug = existing ? `${baseSlug}-${id.slice(0, 6)}` : baseSlug;
  const now = nowUtcTimestamp();

  await sqlExecute(
    `INSERT INTO designs (
      id, design_no, slug, photo, icon_photo_url, attributes,
      gross_weight, less_weight, carat_weight, net_weight, less_weight_item,
      created_at, purity_name, purity, sale_rate, item_name, item_group_name,
      extra_photos, category_id, description, metal_type, stock_qty, sku,
      is_featured, is_active, updated_at
    ) VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?, '[]', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id,
      input.design_no.trim(),
      slug,
      input.photo.trim(),
      input.icon_photo_url?.trim() || input.photo.trim(),
      input.gross_weight,
      input.less_weight || "0.000",
      input.carat_weight || "0.000",
      input.net_weight,
      now,
      input.purity_name?.trim() || null,
      input.purity?.trim() || null,
      input.sale_rate?.trim() || null,
      input.item_name.trim(),
      input.item_group_name.trim(),
      JSON.stringify(input.extra_photos ?? []),
      input.category_id ?? null,
      input.description?.trim() || null,
      input.metal_type.trim() || "Yellow Gold",
      input.stock_qty,
      input.sku?.trim() || `RL-${input.design_no.trim().toUpperCase()}`,
      input.is_featured ? 1 : 0,
      input.is_active ? 1 : 0,
      now,
    ]
  );

  const row = await sqlOne<RawDesignRow>(
    `${DESIGN_SELECT} WHERE d.id = ? LIMIT 1`,
    [id]
  );
  if (!row) {
    throw new Error("Design not found after insert.");
  }
  return mapDesign(row);
}

export async function updateDesignRecord(
  id: string,
  input: DesignWriteInput
): Promise<Design> {
  const updated = await sqlOne<{ id: string }>(
    `UPDATE designs SET
      design_no = ?,
      photo = ?,
      icon_photo_url = ?,
      gross_weight = ?,
      less_weight = ?,
      carat_weight = ?,
      net_weight = ?,
      purity_name = ?,
      purity = ?,
      sale_rate = ?,
      item_name = ?,
      item_group_name = ?,
      extra_photos = ?,
      category_id = ?,
      description = ?,
      metal_type = ?,
      stock_qty = ?,
      sku = ?,
      is_featured = ?,
      is_active = ?,
      updated_at = ?
     WHERE id = ?
     RETURNING id`,
    [
      input.design_no.trim(),
      input.photo.trim(),
      input.icon_photo_url?.trim() || input.photo.trim(),
      input.gross_weight,
      input.less_weight || "0.000",
      input.carat_weight || "0.000",
      input.net_weight,
      input.purity_name?.trim() || null,
      input.purity?.trim() || null,
      input.sale_rate?.trim() || null,
      input.item_name.trim(),
      input.item_group_name.trim(),
      JSON.stringify(input.extra_photos ?? []),
      input.category_id ?? null,
      input.description?.trim() || null,
      input.metal_type.trim() || "Yellow Gold",
      input.stock_qty,
      input.sku?.trim() || null,
      input.is_featured ? 1 : 0,
      input.is_active ? 1 : 0,
      nowUtcTimestamp(),
      id,
    ]
  );

  if (!updated) {
    throw new DomainError("Product not found.");
  }

  const row = await sqlOne<RawDesignRow>(
    `${DESIGN_SELECT} WHERE d.id = ? LIMIT 1`,
    [id]
  );
  if (!row) {
    throw new DomainError("Product not found.");
  }
  return mapDesign(row);
}

export async function deleteDesignRecord(id: string): Promise<void> {
  const deleted = await sqlOne<{ id: string }>(
    "DELETE FROM designs WHERE id = ? RETURNING id",
    [id]
  );
  if (!deleted) {
    throw new DomainError("Product not found.");
  }
}

export async function updateDesignInventoryRecord(
  id: string,
  stockQty: number,
  saleRate?: string | null
): Promise<void> {
  const now = nowUtcTimestamp();
  const updated =
    saleRate !== undefined
      ? await sqlOne<{ id: string }>(
          `UPDATE designs SET stock_qty = ?, sale_rate = ?, updated_at = ? WHERE id = ? RETURNING id`,
          [stockQty, saleRate?.trim() || null, now, id]
        )
      : await sqlOne<{ id: string }>(
          `UPDATE designs SET stock_qty = ?, updated_at = ? WHERE id = ? RETURNING id`,
          [stockQty, now, id]
        );

  if (!updated) {
    throw new DomainError("Product not found.");
  }
}

export async function toggleDesignFlagRecord(
  id: string,
  field: "is_active" | "is_featured",
  value: boolean
): Promise<void> {
  const column = field === "is_featured" ? "is_featured" : "is_active";
  const updated = await sqlOne<{ id: string }>(
    `UPDATE designs SET ${column} = ?, updated_at = ? WHERE id = ? RETURNING id`,
    [value ? 1 : 0, nowUtcTimestamp(), id]
  );
  if (!updated) {
    throw new DomainError("Product not found.");
  }
}

export async function bulkUpdateInventoryRecords(
  updates: Array<{ id: string; stockQty: number; saleRate: string | null }>
): Promise<void> {
  if (updates.length === 0) {
    throw new DomainError("No inventory updates provided.");
  }

  const dedupedIds = Array.from(new Set(updates.map((u) => u.id)));
  const placeholders = dedupedIds.map(() => "?").join(", ");
  const existingRows = await sqlAll<{ id: string }>(
    `SELECT id FROM designs WHERE id IN (${placeholders})`,
    dedupedIds
  );
  if (existingRows.length !== dedupedIds.length) {
    throw new DomainError("One or more products were not found.");
  }

  const now = nowUtcTimestamp();
  await sqlBatch(
    updates.map((u) => ({
      query:
        "UPDATE designs SET stock_qty = ?, sale_rate = ?, updated_at = ? WHERE id = ?",
      params: [Math.max(0, u.stockQty), u.saleRate?.trim() || null, now, u.id],
    }))
  );
}
