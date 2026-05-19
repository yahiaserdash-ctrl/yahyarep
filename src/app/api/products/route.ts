import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const products = await db.product.findMany({
    where: { isActive: true },
    include: {
      category: true,
      inventory: { select: { quantity: true, lowStockThreshold: true } },
    },
    orderBy: [{ category: { nameAr: "asc" } }, { nameAr: "asc" }],
  });

  return NextResponse.json(products);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { nameAr, nameEn, basePrice, categoryId, initialStock = 0, lowStockThreshold = 10 } = body;

  if (!nameAr || !nameEn || !basePrice || !categoryId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const product = await db.product.create({
    data: {
      nameAr,
      nameEn,
      basePrice,
      categoryId,
      inventory: {
        create: {
          quantity: initialStock,
          lowStockThreshold,
        },
      },
    },
    include: { category: true, inventory: true },
  });

  return NextResponse.json(product, { status: 201 });
}
