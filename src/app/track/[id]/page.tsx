import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import type { OrderStatus } from "@/types";

const STATUS_ORDER: OrderStatus[] = [
  "NEW",
  "PENDING",
  "PROCESSING",
  "SHIPPING",
  "DELIVERED",
];

const STATUS_LABELS: Record<OrderStatus, { ar: string }> = {
  NEW: { ar: "تم استلام الطلب" },
  PENDING: { ar: "الطلب معلق" },
  PROCESSING: { ar: "قيد التجهيز" },
  SHIPPING: { ar: "في الطريق إليك" },
  DELIVERED: { ar: "تم التسليم" },
  CANCELLED: { ar: "تم إلغاء الطلب" },
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function TrackPage({ params }: Props) {
  const { id } = await params;

  const order = await db.order.findUnique({
    where: { id },
    include: {
      customer: true,
      items: { include: { product: true } },
      statusHistory: { orderBy: { changedAt: "asc" } },
    },
  });

  if (!order) notFound();

  const currentStatusIndex = STATUS_ORDER.indexOf(order.status as OrderStatus);
  const isCancelled = order.status === "CANCELLED";

  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950 py-12 px-4">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="text-center">
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            تتبع الطلب
          </h1>
          <p className="mt-1 text-sm font-mono text-neutral-500">
            #{id.slice(-12).toUpperCase()}
          </p>
        </div>

        {/* Status Badge */}
        <Card className="text-center">
          <OrderStatusBadge status={order.status as OrderStatus} />
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            {STATUS_LABELS[order.status as OrderStatus]?.ar}
          </p>
        </Card>

        {/* Timeline */}
        {!isCancelled && (
          <Card>
            <h2 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-4">
              مراحل الطلب
            </h2>
            <div className="space-y-0">
              {STATUS_ORDER.map((status, index) => {
                const isDone = currentStatusIndex >= index;
                const isCurrent = currentStatusIndex === index;
                const historyEntry = order.statusHistory.find(
                  (h) => h.status === status
                );

                return (
                  <div key={status} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors ${
                          isDone
                            ? "bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900"
                            : "bg-white border-neutral-200 text-neutral-400 dark:bg-neutral-900 dark:border-neutral-700"
                        } ${isCurrent ? "ring-4 ring-neutral-200 dark:ring-neutral-800" : ""}`}
                      >
                        {isDone ? (
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                        ) : (
                          index + 1
                        )}
                      </div>
                      {index < STATUS_ORDER.length - 1 && (
                        <div
                          className={`w-0.5 h-8 ${
                            isDone && currentStatusIndex > index
                              ? "bg-neutral-900 dark:bg-white"
                              : "bg-neutral-200 dark:bg-neutral-700"
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-6 flex-1">
                      <p
                        className={`text-sm font-medium ${
                          isDone
                            ? "text-neutral-900 dark:text-neutral-100"
                            : "text-neutral-400 dark:text-neutral-600"
                        }`}
                      >
                        {STATUS_LABELS[status].ar}
                      </p>
                      {historyEntry && (
                        <p className="text-xs text-neutral-400 mt-0.5">
                          {formatDateTime(historyEntry.changedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Order Details */}
        <Card>
          <h2 className="text-sm font-medium text-neutral-500 dark:text-neutral-400 mb-4">
            تفاصيل الطلب
          </h2>
          <div className="space-y-2">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span className="text-neutral-700 dark:text-neutral-300">
                  {item.product?.nameAr ?? "منتج"} x{item.quantity}
                </span>
                <span className="font-medium">
                  {formatCurrency(item.quantity * Number(item.customPrice))}
                </span>
              </div>
            ))}
            <div className="border-t border-neutral-100 dark:border-neutral-800 pt-2 mt-2 flex justify-between font-semibold">
              <span>المجموع</span>
              <span>{formatCurrency(Number(order.totalAfter))}</span>
            </div>
            <div className="flex justify-between text-sm text-neutral-500 mt-1">
              <span>طريقة الدفع</span>
              <span>{order.paymentMethod === "CASH" ? "نقداً عند التسليم" : "تحويل بنكي"}</span>
            </div>
          </div>
        </Card>

        <p className="text-center text-xs text-neutral-400">
          تاريخ الطلب: {formatDateTime(order.createdAt)}
        </p>
      </div>
    </main>
  );
}
