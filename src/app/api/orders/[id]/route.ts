import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import type { OrderStatus } from "@/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const order = await db.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: { include: { product: { include: { category: true } } } },
      statusHistory: {
        include: { user: { select: { name: true } } },
        orderBy: { changedAt: "asc" },
      },
      coupon: true,
    },
  });

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(order);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json();
  const { status, note } = body;

  if (!status) return NextResponse.json({ error: "Status required" }, { status: 400 });

  const validStatuses: OrderStatus[] = [
    "NEW", "PENDING", "PROCESSING", "SHIPPING", "DELIVERED", "CANCELLED",
  ];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const order = await db.order.update({
    where: { id },
    data: {
      status,
      statusHistory: {
        create: {
          status,
          changedBy: session.user.id,
          note,
        },
      },
    },
    include: {
      customer: true,
      items: { include: { product: true } },
      statusHistory: {
        include: { user: { select: { name: true } } },
        orderBy: { changedAt: "asc" },
      },
    },
  });

  return NextResponse.json(order);
}
