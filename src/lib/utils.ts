import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ar-IQ", {
    style: "decimal",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + " د.ع";
}

export function formatDate(date: string | Date, locale = "ar-IQ"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date, locale = "ar-IQ"): string {
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function calculateOrderTotal(
  items: { quantity: number; customPrice: number }[],
  discountType: string,
  discountValue: number
): { totalBefore: number; totalAfter: number; discountAmount: number } {
  const totalBefore = items.reduce(
    (sum, item) => sum + item.quantity * item.customPrice,
    0
  );

  let discountAmount = 0;
  if (discountType === "PERCENTAGE" && discountValue > 0) {
    discountAmount = (totalBefore * discountValue) / 100;
  } else if (discountType === "FIXED" && discountValue > 0) {
    discountAmount = Math.min(discountValue, totalBefore);
  }

  const totalAfter = Math.max(0, totalBefore - discountAmount);
  return { totalBefore, totalAfter, discountAmount };
}

export function buildWhatsAppUrl(
  phone: string,
  message: string
): string {
  const cleaned = phone.replace(/\D/g, "");
  const withCode = cleaned.startsWith("964")
    ? cleaned
    : cleaned.startsWith("0")
    ? "964" + cleaned.slice(1)
    : "964" + cleaned;
  return `https://wa.me/${withCode}?text=${encodeURIComponent(message)}`;
}

export function generateOrderId(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `ORD-${y}${m}${d}-${rand}`;
}
