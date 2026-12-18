import { cacheLife, cacheTag } from "next/cache";
import { DomainError } from "@/lib/errors";
import { sqlAll, sqlOne } from "@/lib/sql";
import { slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

type RawCategoryRow = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_featured: number;
  sort_order: number;
  product_count?: number | string;
};

function mapCategory(row: RawCategoryRow): Category {
  return {
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    description: row.description,
    image_url: row.image_url,
    is_featured: Boolean(row.is_featured),
    sort_order: Number(row.sort_order),
    product_count: Number(row.product_count ?? 0),
  };
}

export async function getCategories(includeEmpty = true): Promise<Category[]> {
  "use cache";
  cacheTag("categories", "designs");
  cacheLife("hours");

  const rows = await sqlAll<RawCategoryRow>(
    `SELECT c.*, COUNT(CASE WHEN d.is_active = 1 THEN 1 END) as product_count
     FROM categories c
     LEFT JOIN designs d ON d.category_id = c.id
     GROUP BY c.id
     ORDER BY c.sort_order ASC, c.id ASC`
  );

  const mapped = rows.map(mapCategory);
  return includeEmpty ? mapped : mapped.filter((c) => (c.product_count ?? 0) > 0);
}

export async function getFeaturedCategories(): Promise<Category[]> {
  const all = await getCategories(true);
  return all.filter((c) => c.is_featured && c.name.toLowerCase() !== "test");
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");

  const row = await sqlOne<RawCategoryRow>(
    `SELECT c.*, COUNT(CASE WHEN d.is_active = 1 THEN 1 END) as product_count
     FROM categories c
     LEFT JOIN designs d ON d.category_id = c.id
     WHERE c.slug = ?
     GROUP BY c.id
     LIMIT 1`,
    [slug]
  );

  return row ? mapCategory(row) : null;
}

export async function createCategoryRecord(input: {
  name: string;
  slug?: string;
  description?: string | null;
  image_url?: string | null;
  is_featured: boolean;
  sort_order: number;
}): Promise<Category> {
  const resolvedSlug = input.slug?.trim()
    ? slugify(input.slug)
    : slugify(input.name);
  const row = await sqlOne<RawCategoryRow>(
    `INSERT INTO categories (name, slug, description, image_url, is_featured, sort_order)
     VALUES (?, ?, ?, ?, ?, ?)
     RETURNING *`,
    [
      input.name.trim(),
      resolvedSlug,
      input.description || null,
      input.image_url || null,
      input.is_featured ? 1 : 0,
      input.sort_order,
    ]
  );

  if (!row) {
    throw new Error("Failed to create category.");
  }
  return mapCategory(row);
}

export async function updateCategoryRecord(
  id: number,
  input: {
    name: string;
    slug?: string;
    description?: string | null;
    image_url?: string | null;
    is_featured: boolean;
    sort_order: number;
  }
): Promise<Category> {
  const resolvedSlug = input.slug?.trim()
    ? slugify(input.slug)
    : slugify(input.name);
  const row = await sqlOne<RawCategoryRow>(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, image_url = ?, is_featured = ?, sort_order = ?
     WHERE id = ?
     RETURNING *`,
    [
      input.name.trim(),
      resolvedSlug,
      input.description || null,
      input.image_url || null,
      input.is_featured ? 1 : 0,
      input.sort_order,
      id,
    ]
  );

  if (!row) {
    throw new DomainError("Category not found.");
  }
  return mapCategory(row);
}

export async function deleteCategoryRecord(id: number): Promise<void> {
  const deleted = await sqlOne<{ id: number }>(
    "DELETE FROM categories WHERE id = ? RETURNING id",
    [id]
  );
  if (!deleted) {
    throw new DomainError("Category not found.");
  }
}
