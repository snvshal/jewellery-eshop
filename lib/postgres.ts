import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { SEED_CATEGORIES, SEED_COMPANY, SEED_DESIGNS } from "@/db/seed-data";

const globalForPg = globalThis as unknown as {
  __neonSql?: NeonQueryFunction<false, false>;
  __neonInitPromise?: Promise<void>;
};

export function isPostgresConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && (url.startsWith("postgres://") || url.startsWith("postgresql://")));
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const digest = hashPassword(password);
  if (digest.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(digest, "utf8"),
    Buffer.from(storedHash, "utf8")
  );
}

function getRawClient(): NeonQueryFunction<false, false> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) {
    throw new Error("DATABASE_URL is not configured.");
  }
  if (!globalForPg.__neonSql) {
    globalForPg.__neonSql = neon(url);
  }
  return globalForPg.__neonSql;
}

export async function initializePostgresSchemaAndSeed(
  forceSeed = false
): Promise<void> {
  const sql = getRawClient();

  if (!forceSeed) {
    const regRows = (await sql.query(
      `SELECT
        to_regclass('public.company')::text AS company_table,
        to_regclass('public.email_otps')::text AS otps_table,
        to_regclass('public.idx_pg_order_items_order')::text AS order_items_idx`,
      []
    )) as Array<{
      company_table: string | null;
      otps_table: string | null;
      order_items_idx: string | null;
    }>;

    if (
      regRows[0]?.company_table &&
      regRows[0]?.otps_table &&
      regRows[0]?.order_items_idx
    ) {
      const companyRows = (await sql.query(
        "SELECT COUNT(*)::int AS company_count FROM company",
        []
      )) as Array<{ company_count: number }>;
      if ((companyRows[0]?.company_count ?? 0) > 0) {
        return;
      }
    }
  }

  const schemaPath = path.join(process.cwd(), "db", "postgres-schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");
  const cleanedSql = schemaSql.replace(/^\s*--.*$/gm, "");
  const statements = cleanedSql
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const stmt of statements) {
    await sql.query(stmt, []);
  }

  const countRows = (await sql.query(
    "SELECT COUNT(*)::int AS count FROM company",
    []
  )) as Array<{ count: number }>;

  if (forceSeed || (countRows[0]?.count ?? 0) === 0) {
    await sql.query(
      `INSERT INTO company (
        id, company_logo, company_name, company_address, company_email,
        company_contact_number, country_phone_code, whatsapp_url,
        facebook_url, instagram_url, linkedin_url, youtube_url,
        tagline, announcement_text, gst_number, currency_symbol, theme_preset
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)
      ON CONFLICT (id) DO NOTHING`,
      [
        SEED_COMPANY.id,
        SEED_COMPANY.company_logo,
        SEED_COMPANY.company_name,
        SEED_COMPANY.company_address,
        SEED_COMPANY.company_email,
        SEED_COMPANY.company_contact_number,
        SEED_COMPANY.country_phone_code,
        SEED_COMPANY.whatsapp_url,
        SEED_COMPANY.facebook_url,
        SEED_COMPANY.instagram_url,
        SEED_COMPANY.linkedin_url,
        SEED_COMPANY.youtube_url,
        SEED_COMPANY.tagline,
        SEED_COMPANY.announcement_text,
        SEED_COMPANY.gst_number,
        SEED_COMPANY.currency_symbol,
        SEED_COMPANY.theme_preset,
      ]
    );

    for (const cat of SEED_CATEGORIES) {
      await sql.query(
        `INSERT INTO categories (id, name, slug, description, image_url, is_featured, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [
          cat.id,
          cat.name,
          cat.slug,
          cat.description,
          cat.image_url,
          cat.is_featured,
          cat.sort_order,
        ]
      );
    }

    await sql.query(
      `SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE((SELECT MAX(id) FROM categories), 1))`,
      []
    );

    for (const d of SEED_DESIGNS) {
      await sql.query(
        `INSERT INTO designs (
          id, design_no, slug, photo, icon_photo_url, attributes,
          gross_weight, less_weight, carat_weight, net_weight, less_weight_item,
          created_at, purity_name, purity, sale_rate, item_name, item_group_name,
          extra_photos, category_id, description, metal_type, stock_qty, sku,
          is_featured, is_active
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25)
        ON CONFLICT (id) DO NOTHING`,
        [
          d.id,
          d.design_no,
          d.slug,
          d.photo,
          d.icon_photo_url,
          d.attributes,
          d.gross_weight,
          d.less_weight,
          d.carat_weight,
          d.net_weight,
          d.less_weight_item,
          d.created_at,
          d.purity_name,
          d.purity,
          d.sale_rate,
          d.item_name,
          d.item_group_name,
          JSON.stringify(d.extra_photos),
          d.category_id,
          d.description,
          d.metal_type,
          d.stock_qty,
          d.sku,
          d.is_featured,
          d.is_active,
        ]
      );
    }

    const seedAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const seedAdminPassword = process.env.ADMIN_PASSWORD?.trim();
    if (seedAdminEmail && seedAdminPassword) {
      await sql.query(
        `INSERT INTO admin_users (id, email, name, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email,
           password_hash = EXCLUDED.password_hash`,
        [
          "admin-001",
          seedAdminEmail,
          "Atelier Director",
          hashPassword(seedAdminPassword),
          "super_admin",
        ]
      );
    }

    await sql.query(
      `INSERT INTO customers (id, name, email, phone, address, city, state, pincode)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        "cust-001",
        "Aarohi Mehta",
        "aarohi.mehta@example.com",
        "9825011223",
        "14 Parle Point, Athwa Lines",
        "Surat",
        "Gujarat",
        "395007",
      ]
    );

    await sql.query(
      `INSERT INTO customers (id, name, email, phone, address, city, state, pincode)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        "cust-002",
        "Kavya Desai",
        "kavya.desai@example.com",
        "9879044556",
        "B-402 Vesu Canal Road",
        "Surat",
        "Gujarat",
        "395007",
      ]
    );

    await sql.query(
      `INSERT INTO orders (
        id, order_number, customer_id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, status, payment_method, payment_status,
        subtotal, tax_amount, total_amount, notes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      ON CONFLICT (id) DO NOTHING`,
      [
        "ord-001",
        "RL-2026-1001",
        "cust-001",
        "Aarohi Mehta",
        "aarohi.mehta@example.com",
        "9825011223",
        "14 Parle Point, Athwa Lines",
        "Surat",
        "Gujarat",
        "395007",
        "confirmed",
        "bank_transfer",
        "paid",
        15000,
        450,
        15450,
        "Gift packaging requested",
        "2026-12-14 11:20:00",
      ]
    );

    await sql.query(
      `INSERT INTO order_items (
        id, order_id, design_id, design_no, item_name, photo, quantity,
        unit_price, net_weight, purity_name, is_quote_only
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO NOTHING`,
      [
        "oi-001",
        "ord-001",
        "6925e9aa-9d68-4577-b05d-c4d235b7ba10-6371",
        "LT0017",
        "Ladies Tops",
        "https://storage.socioledger.com/aanyor/gold/attachment/20261215/fd8c73b8-62a3-4d51-8b9c-e18d93bf321b-1308.jpg",
        1,
        15000,
        "9.000",
        "22 KT",
        0,
      ]
    );

    await sql.query(
      `INSERT INTO orders (
        id, order_number, customer_id, customer_name, customer_email, customer_phone,
        shipping_address, city, state, pincode, status, payment_method, payment_status,
        subtotal, tax_amount, total_amount, notes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
      ON CONFLICT (id) DO NOTHING`,
      [
        "ord-002",
        "RL-2026-1002",
        "cust-002",
        "Kavya Desai",
        "kavya.desai@example.com",
        "9879044556",
        "B-402 Vesu Canal Road",
        "Surat",
        "Gujarat",
        "395007",
        "pending",
        "atelier_quote",
        "pending",
        0,
        0,
        0,
        "Private viewing & 22 KT custom quote requested for Mangalsutra Sutra0015",
        "2026-12-16 16:05:00",
      ]
    );

    await sql.query(
      `INSERT INTO order_items (
        id, order_id, design_id, design_no, item_name, photo, quantity,
        unit_price, net_weight, purity_name, is_quote_only
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO NOTHING`,
      [
        "oi-002",
        "ord-002",
        "ad6c41d8-8abc-4aea-b49c-3360dda7da29-1221",
        "Sutra0015",
        "Mangalsutra",
        "https://storage.socioledger.com/aanyor/gold/attachment/20261004/c69d8944-ccfa-44e9-988f-baee9c4b7a42-5068.jpg",
        1,
        0,
        "20.000",
        null,
        1,
      ]
    );
  }
}

export async function getNeonSql(): Promise<NeonQueryFunction<false, false>> {
  const sql = getRawClient();
  if (!globalForPg.__neonInitPromise) {
    globalForPg.__neonInitPromise = initializePostgresSchemaAndSeed(false).catch(
      (err) => {
        globalForPg.__neonInitPromise = undefined;
        throw err;
      }
    );
  }
  await globalForPg.__neonInitPromise;
  return sql;
}
