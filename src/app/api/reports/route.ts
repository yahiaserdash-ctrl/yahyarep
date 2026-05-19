import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { OrderStatus, type Prisma } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") ?? "sales";
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  const dateFilter: { gte?: Date; lte?: Date } = {};
  if (from) dateFilter.gte = new Date(from);
  if (to) {
    const toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    dateFilter.lte = toDate;
  }

  const baseWhere: Prisma.OrderWhereInput = {
    status: { notIn: [OrderStatus.CANCELLED] },
    ...(Object.keys(dateFilter).length ? { createdAt: dateFilter } : {}),
  };

  if (type === "sales") {
    const orders = await db.order.findMany({
      where: baseWhere,
      select: {
        createdAt: true,
        totalBefore: true,
        totalAfter: true,
      },
      orderBy: { createdAt: "asc" },
    });

    const grouped: Record<string, { orders: number; revenue: number; discounts: number }> = {};
    for (const order of orders) {
      const day = order.createdAt.toISOString().split("T")[0];
      if (!grouped[day]) grouped[day] = { orders: 0, revenue: 0, discounts: 0 };
      grouped[day].orders++;
      grouped[day].revenue += Number(order.totalAfter);
      grouped[day].discounts += Number(order.totalBefore) - Number(order.totalAfter);
    }

    const data = Object.entries(grouped).map(([date, vals]) => ({
      date,
      ...vals,
      netRevenue: vals.revenue,
    }));

    return NextResponse.json(data);
  }

  if (type === "top-products") {
    const items = await db.orderItem.groupBy({
      by: ["productId"],
      where: { order: baseWhere },
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { subtotal: "desc" } },
      take: 10,
    });

    const productIds = items.map((i) => i.productId);
    const products = await db.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, nameAr: true, nameEn: true },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    const data = items.map((item) => ({
      product: productMap.get(item.productId),
      quantity: item._sum?.quantity ?? 0,
      revenue: Number(item._sum?.subtotal ?? 0),
    }));

    return NextResponse.json(data);
  }

  if (type === "top-customers") {
    const orders = await db.order.groupBy({
      by: ["customerId"],
      where: baseWhere,
      _sum: { totalAfter: true },
      _count: { _all: true },
      orderBy: { _sum: { totalAfter: "desc" } },
      take: 10,
    });

    const customerIds = orders.map((o) => o.customerId);
    const customers = await db.customer.findMany({
      where: { id: { in: customerIds } },
      select: { id: true, name: true, phone: true },
    });
    const customerMap = new Map(customers.map((c) => [c.id, c]));

    const data = orders.map((o) => ({
      customer: customerMap.get(o.customerId),
      orderCount: o._count._all,
      totalSpent: Number(o._sum?.totalAfter ?? 0),
    }));

    return NextResponse.json(data);
  }

  if (type === "profit-loss") {
    const [revenue, discounts] = await Promise.all([
      db.order.aggregate({
        where: baseWhere,
        _sum: { totalAfter: true, totalBefore: true },
        _count: { _all: true },
      }),
      db.order.aggregate({
        where: baseWhere,
        _sum: { discountValue: true },
      }),
    ]);

    const totalAfter = Number(revenue._sum?.totalAfter ?? 0);
    const totalBefore = Number(revenue._sum?.totalBefore ?? 0);
    const count = revenue._count._all;

    return NextResponse.json({
      totalRevenue: totalAfter,
      grossRevenue: totalBefore,
      totalDiscounts: totalBefore - totalAfter,
      orderCount: count,
      averageOrderValue: count > 0 ? totalAfter / count : 0,
      totalDiscountValue: Number(discounts._sum?.discountValue ?? 0),
    });
  }

  return NextResponse.json({ error: "Invalid report type" }, { status: 400 });
}
