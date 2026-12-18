import { NextResponse } from "next/server";
import { getCloudinaryConfig } from "@/lib/cloudinary";
import { sqlOne } from "@/lib/sql";

export async function GET() {
  const row = await sqlOne<{ c: number | string }>(
    "SELECT COUNT(*) as c FROM designs",
  );

  return NextResponse.json({
    status: "ok",
    database: "neon-postgres",
    designs: Number(row?.c ?? 0),
    cloudinaryConfigured: Boolean(getCloudinaryConfig()),
  });
}
