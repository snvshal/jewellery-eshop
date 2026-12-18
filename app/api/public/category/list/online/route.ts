import { NextResponse } from "next/server";
import { getCategories } from "@/lib/services/categories";

async function listCategories() {
  const categories = await getCategories(true);
  return NextResponse.json({
    data: categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
  });
}

export async function GET() {
  return listCategories();
}

export async function POST() {
  return listCategories();
}
