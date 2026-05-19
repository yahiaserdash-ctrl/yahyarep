import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

const statusConfig: Record<
  OrderStatus,
  { label: string; labelEn: string; className: string }
> = {
  NEW: {
    label: "جديد",
    labelEn: "New",
    className:
      "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  },
  PENDING: {
    label: "معلق",
    labelEn: "Pending",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  },
  PROCESSING: {
    label: "قيد التجهيز",
    labelEn: "Processing",
    className:
      "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  },
  SHIPPING: {
    label: "في الطريق",
    labelEn: "Shipping",
    className:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400",
  },
  DELIVERED: {
    label: "تم التسليم",
    labelEn: "Delivered",
    className:
      "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  },
  CANCELLED: {
    label: "ملغى",
    labelEn: "Cancelled",
    className:
      "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  },
};

interface BadgeProps {
  status: OrderStatus;
  locale?: "ar" | "en";
  className?: string;
}

export function OrderStatusBadge({ status, locale = "ar", className }: BadgeProps) {
  const config = statusConfig[status];
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        config.className,
        className
      )}
    >
      {locale === "ar" ? config.label : config.labelEn}
    </span>
  );
}

interface GenericBadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
  className?: string;
}

export function Badge({
  children,
  variant = "default",
  className,
}: GenericBadgeProps) {
  const variants = {
    default:
      "bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300",
    success:
      "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400",
    warning:
      "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    error: "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    info: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
