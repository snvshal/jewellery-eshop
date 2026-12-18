import { cacheLife, cacheTag } from "next/cache";
import { nowUtcTimestamp, sqlExecute, sqlOne } from "@/lib/sql";
import type { Company } from "@/lib/types";

export async function getCompany(): Promise<Company> {
  "use cache";
  cacheTag("company");
  cacheLife("hours");

  const row = await sqlOne<Company>(
    "SELECT * FROM company WHERE id = 'online' LIMIT 1"
  );

  if (!row) {
    throw new Error("Company record not initialized in database.");
  }
  return {
    ...row,
    theme_preset: row.theme_preset || "emerald",
  };
}

export async function updateCompanyRecord(
  input: Omit<Company, "id" | "updated_at">
): Promise<Company> {
  await sqlExecute(
    `UPDATE company SET
      company_logo = ?,
      company_name = ?,
      company_address = ?,
      company_email = ?,
      company_contact_number = ?,
      country_phone_code = ?,
      whatsapp_url = ?,
      facebook_url = ?,
      instagram_url = ?,
      linkedin_url = ?,
      youtube_url = ?,
      tagline = ?,
      announcement_text = ?,
      gst_number = ?,
      currency_symbol = ?,
      theme_preset = ?,
      updated_at = ?
     WHERE id = 'online'`,
    [
      input.company_logo || null,
      input.company_name,
      input.company_address,
      input.company_email,
      input.company_contact_number,
      input.country_phone_code,
      input.whatsapp_url || null,
      input.facebook_url || null,
      input.instagram_url || null,
      input.linkedin_url || null,
      input.youtube_url || null,
      input.tagline,
      input.announcement_text,
      input.gst_number || null,
      input.currency_symbol,
      input.theme_preset || "emerald",
      nowUtcTimestamp(),
    ]
  );

  const updated = await sqlOne<Company>(
    "SELECT * FROM company WHERE id = 'online' LIMIT 1"
  );
  if (!updated) {
    throw new Error("Company record missing after update.");
  }
  return {
    ...updated,
    theme_preset: updated.theme_preset || "emerald",
  };
}
