import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const categories = await db.category.findMany({
    where: { isActive: true },
    include: { _count: { select: { products: true } } },
    orderBy: { nameAr: "asc" },
  });
  return NextResponse.json(categories);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { nameAr, nameEn } = await req.json();
  if (!nameAr || !nameEn) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const category = await db.category.create({ data: { nameAr, nameEn } });
  return NextResponse.json(category, { status: 201 });
}
