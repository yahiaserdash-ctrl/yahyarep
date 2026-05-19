import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const customer = await db.customer.findUnique({
    where: { id },
    include: {
      orders: {
        include: {
          items: { include: { product: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const totalSpent = customer.orders.reduce(
    (sum, o) => sum + Number(o.totalAfter),
    0
  );

  return NextResponse.json({ ...customer, totalSpent });
}
