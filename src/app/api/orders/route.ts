import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { calculateOrderTotal } from "@/lib/utils";
import type { CreateOrderInput } from "@/types";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") ?? "1");
  const limit = parseInt(searchParams.get("limit") ?? "20");
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const payment = searchParams.get("payment") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { customer: { name: { contains: search, mode: "insensitive" } } },
      { customer: { phone: { contains: search } } },
      { id: { contains: search, mode: "insensitive" } },
    ];
  }
  if (status) where.status = status;
  if (payment) where.paymentMethod = payment;
  if (from || to) {
    where.createdAt = {};
    if (from) (where.createdAt as Record<string, Date>).gte = new Date(from);
    if (to) {
      const toDate = new Date(to);
      toDate.setHours(23, 59, 59, 999);
      (where.createdAt as Record<string, Date>).lte = toDate;
    }
  }

  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      include: {
        customer: true,
        items: { include: { product: { include: { category: true } } } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.order.count({ where }),
  ]);

  return NextResponse.json({
    orders,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}

export async function POST(req: NextRequest) {
  const body: CreateOrderInput = await req.json();
  const { customer, items, paymentMethod, discountType, discountValue = 0, couponCode, notes } = body;

  if (!customer?.name || !customer?.phone || !customer?.address || !items?.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Resolve products and prices
  const productIds = items.map((i) => i.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { inventory: true },
  });

  const productMap = new Map(products.map((p) => [p.id, p]));

  const resolvedItems = items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) throw new Error(`Product ${item.productId} not found`);
    const unitPrice = Number(product.basePrice);
    const customPrice = item.customPrice ?? unitPrice;
    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice,
      customPrice,
      subtotal: item.quantity * customPrice,
    };
  });

  // Resolve coupon
  let couponId: string | undefined;
  let resolvedDiscountType = discountType;
  let resolvedDiscountValue = discountValue;

  if (discountType === "COUPON" && couponCode) {
    const coupon = await db.coupon.findUnique({
      where: { code: couponCode.trim().toUpperCase() },
    });
    if (coupon && coupon.isActive) {
      couponId = coupon.id;
      resolvedDiscountType = coupon.type as typeof discountType;
      resolvedDiscountValue = Number(coupon.value);
    }
  }

  const { totalBefore, totalAfter } = calculateOrderTotal(
    resolvedItems,
    resolvedDiscountType,
    resolvedDiscountValue
  );

  // Find or create customer
  let dbCustomer = await db.customer.findFirst({
    where: { phone: customer.phone },
  });

  if (!dbCustomer) {
    dbCustomer = await db.customer.create({
      data: {
        name: customer.name,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
      },
    });
  } else {
    await db.customer.update({
      where: { id: dbCustomer.id },
      data: { name: customer.name, address: customer.address, city: customer.city },
    });
  }

  const order = await db.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        customerId: dbCustomer!.id,
        status: "NEW",
        paymentMethod,
        discountType: resolvedDiscountType,
        discountValue: resolvedDiscountValue,
        couponId,
        totalBefore,
        totalAfter,
        notes,
        items: {
          create: resolvedItems,
        },
        statusHistory: {
          create: { status: "NEW" },
        },
      },
      include: {
        customer: true,
        items: { include: { product: true } },
        statusHistory: true,
      },
    });

    // Deduct inventory
    for (const item of resolvedItems) {
      const inventory = productMap.get(item.productId)?.inventory;
      if (inventory) {
        await tx.inventory.update({
          where: { id: inventory.id },
          data: { quantity: { decrement: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            inventoryId: inventory.id,
            type: "OUT",
            quantity: item.quantity,
            reason: `طلب #${newOrder.id.slice(-8)}`,
          },
        });
      }
    }

    // Increment coupon usage
    if (couponId) {
      await tx.coupon.update({
        where: { id: couponId },
        data: { usedCount: { increment: 1 } },
      });
    }

    return newOrder;
  });

  return NextResponse.json(order, { status: 201 });
}
