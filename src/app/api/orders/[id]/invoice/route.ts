import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { renderToBuffer } from "@react-pdf/renderer";
import { InvoicePDF } from "@/lib/pdf";
import type { Order } from "@/types";
import React from "react";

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
    },
  });

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const companySetting = await db.systemSetting.findUnique({
    where: { key: "companyName" },
  });
  const companyName = companySetting?.value ?? "منصة الطلبات";

  const serialized = JSON.parse(JSON.stringify(order)) as Order;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const element = React.createElement(InvoicePDF, { order: serialized, companyName }) as any;
  const buffer = await renderToBuffer(element);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="invoice-${id.slice(-8)}.pdf"`,
    },
  });
}
