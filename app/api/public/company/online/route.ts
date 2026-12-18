import { NextResponse } from "next/server";
import { getCompany } from "@/lib/services/company";

export async function GET() {
  const company = await getCompany();
  return NextResponse.json({ data: company });
}
