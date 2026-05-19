import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const inventory = await db.inventory.findMany({
    include: {
      product: { include: { category: true } },
      movements: { orderBy: { createdAt: "desc" }, take: 5 },
    },
    orderBy: { quantity: "asc" },
  });

  return NextResponse.json(inventory);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { inventoryId, type, quantity, reason } = await req.json();

  if (!inventoryId || !type || !quantity) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const delta = type === "OUT" ? -Math.abs(quantity) : Math.abs(quantity);

  const [movement, inventory] = await db.$transaction([
    db.stockMovement.create({
      data: { inventoryId, type, quantity: Math.abs(quantity), reason },
    }),
    db.inventory.update({
      where: { id: inventoryId },
      data: { quantity: { increment: delta } },
      include: { product: true },
    }),
  ]);

  return NextResponse.json({ movement, inventory }, { status: 201 });
}
