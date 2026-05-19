import { buildWhatsAppUrl } from "./utils";
import type { Order } from "@/types";

export function buildInvoiceWhatsAppMessage(order: Order): string {
  const lines: string[] = [
    "--- فاتورة طلب ---",
    `رقم الطلب: ${order.id}`,
    `التاريخ: ${new Date(order.createdAt).toLocaleDateString("ar-IQ")}`,
    "",
    `الاسم: ${order.customer?.name}`,
    `الهاتف: ${order.customer?.phone}`,
    `العنوان: ${order.customer?.address}`,
    "",
    "المنتجات:",
    ...order.items.map(
      (item) =>
        `- ${item.product?.nameAr ?? "منتج"} x${item.quantity} = ${(item.quantity * item.customPrice).toLocaleString("ar-IQ")} د.ع`
    ),
    "",
    `المجموع قبل الخصم: ${order.totalBefore.toLocaleString("ar-IQ")} د.ع`,
  ];

  if (order.discountType !== "NONE" && order.discountValue > 0) {
    const discountLabel =
      order.discountType === "PERCENTAGE"
        ? `${order.discountValue}%`
        : `${Number(order.discountValue).toLocaleString("ar-IQ")} د.ع`;
    lines.push(`الخصم: ${discountLabel}`);
  }

  lines.push(
    `المجموع النهائي: ${order.totalAfter.toLocaleString("ar-IQ")} د.ع`,
    "",
    `طريقة الدفع: ${order.paymentMethod === "CASH" ? "نقداً عند التسليم" : "تحويل بنكي"}`,
    "",
    "شكراً لتعاملكم معنا"
  );

  return lines.join("\n");
}

export function getWhatsAppOrderLink(order: Order): string {
  if (!order.customer?.phone) return "#";
  const message = buildInvoiceWhatsAppMessage(order);
  return buildWhatsAppUrl(order.customer.phone, message);
}
