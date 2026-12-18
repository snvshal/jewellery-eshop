import { NextRequest, NextResponse } from "next/server";
import { getDesigns } from "@/lib/services/designs";

async function handleDesigns(req: NextRequest) {
  let body: Record<string, unknown> = {};
  if (req.method === "POST") {
    try {
      body = (await req.json()) as Record<string, unknown>;
    } catch {
      body = {};
    }
  }

  const page = Number(body.page ?? req.nextUrl.searchParams.get("page") ?? 1);
  const perPage = Number(
    body.per_page ?? req.nextUrl.searchParams.get("per_page") ?? 100
  );
  const categoryId = body.category_id ? Number(body.category_id) : undefined;
  const search = typeof body.search === "string" ? body.search : undefined;

  const result = await getDesigns({
    page,
    perPage,
    categoryId,
    search,
  });

  return NextResponse.json({
    current_page: result.page,
    data: result.items,
    per_page: result.perPage,
    total: result.total,
    last_page: result.totalPages,
  });
}

export async function GET(req: NextRequest) {
  return handleDesigns(req);
}

export async function POST(req: NextRequest) {
  return handleDesigns(req);
}
