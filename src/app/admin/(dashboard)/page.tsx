import { db } from "@/lib/db";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { StatsCard } from "@/components/ui/Card";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { SalesChart } from "@/components/admin/SalesChart";
import Link from "next/link";

async function getDashboardData() {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    todayOrders,
    monthOrders,
    ordersByStatus,
    recentOrders,
    topProducts,
    lowStockItems,
    salesData,
  ] = await Promise.all([
    db.order.aggregate({
      where: { createdAt: { gte: todayStart }, status: { not: "CANCELLED" } },
      _count: true,
      _sum: { totalAfter: true },
    }),
    db.order.aggregate({
      where: { createdAt: { gte: monthStart }, status: { not: "CANCELLED" } },
      _count: true,
      _sum: { totalAfter: true },
    }),
    db.order.groupBy({
      by: ["status"],
      _count: true,
    }),
    db.order.findMany({
      take: 7,
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    }),
    db.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { subtotal: "desc" } },
      take: 5,
    }),
    db.inventory.findMany({
      where: { quantity: { lte: db.inventory.fields.lowStockThreshold } },
      include: { product: true },
      take: 5,
    }),
    db.order.findMany({
      where: {
        createdAt: { gte: new Date(now.getFullYear(), now.getMonth() - 1, 1) },
        status: { not: "CANCELLED" },
      },
      select: { createdAt: true, totalAfter: true },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  // Build chart data
  const chartMap: Record<string, { revenue: number; orders: number }> = {};
  for (const o of salesData) {
    const day = o.createdAt.toISOString().split("T")[0];
    if (!chartMap[day]) chartMap[day] = { revenue: 0, orders: 0 };
    chartMap[day].revenue += Number(o.totalAfter);
    chartMap[day].orders++;
  }
  const chartData = Object.entries(chartMap)
    .map(([date, vals]) => ({ date, ...vals }))
    .slice(-14);

  // Product names for top products
  const productIds = topProducts.map((t) => t.productId);
  const products = await db.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true, nameAr: true },
  });
  const productMap = new Map(products.map((p) => [p.id, p.nameAr]));

  return {
    todayOrders: todayOrders._count,
    todayRevenue: Number(todayOrders._sum.totalAfter ?? 0),
    monthOrders: monthOrders._count,
    monthRevenue: Number(monthOrders._sum.totalAfter ?? 0),
    ordersByStatus: Object.fromEntries(
      ordersByStatus.map((s) => [s.status, s._count])
    ),
    recentOrders,
    topProducts: topProducts.map((t) => ({
      nameAr: productMap.get(t.productId) ?? "منتج",
      quantity: t._sum.quantity ?? 0,
      revenue: Number(t._sum.subtotal ?? 0),
    })),
    lowStockItems,
    chartData,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          لوحة التحكم
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          نظرة عامة على أداء الشركة
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="طلبات اليوم"
          value={data.todayOrders}
          sub={`${formatCurrency(data.todayRevenue)} إيرادات`}
        />
        <StatsCard
          title="طلبات الشهر"
          value={data.monthOrders}
          sub={`${formatCurrency(data.monthRevenue)} إيرادات`}
        />
        <StatsCard
          title="طلبات جديدة"
          value={data.ordersByStatus["NEW"] ?? 0}
          sub="بانتظار المعالجة"
        />
        <StatsCard
          title="قيد التجهيز"
          value={(data.ordersByStatus["PROCESSING"] ?? 0) + (data.ordersByStatus["PENDING"] ?? 0)}
          sub="طلبات نشطة"
        />
      </div>

      {/* Chart */}
      <SalesChart data={data.chartData} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
            <h2 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              آخر الطلبات
            </h2>
            <Link
              href="/admin/orders"
              className="text-xs text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
            >
              عرض الكل
            </Link>
          </div>
          <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {data.recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
              >
                <div>
                  <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">
                    {order.customer?.name ?? "—"}
                  </p>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <OrderStatusBadge status={order.status as "NEW"} />
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                    {formatCurrency(Number(order.totalAfter))}
                  </span>
                </div>
              </Link>
            ))}
            {data.recentOrders.length === 0 && (
              <p className="text-center text-sm text-neutral-400 py-8">
                لا توجد طلبات بعد
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {/* Top Products */}
          <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
            <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800">
              <h2 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
                أفضل المنتجات
              </h2>
            </div>
            <div className="px-5 py-3 space-y-3">
              {data.topProducts.map((product, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs text-neutral-400 w-4">{i + 1}</span>
                    <span className="text-sm text-neutral-800 dark:text-neutral-200">
                      {product.nameAr}
                    </span>
                  </div>
                  <span className="text-xs text-neutral-500">
                    {product.quantity} قطعة
                  </span>
                </div>
              ))}
              {data.topProducts.length === 0 && (
                <p className="text-sm text-neutral-400 text-center py-2">لا توجد بيانات</p>
              )}
            </div>
          </div>

          {/* Low Stock Alert */}
          {data.lowStockItems.length > 0 && (
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-amber-200 dark:border-amber-800/50 shadow-sm">
              <div className="px-5 py-4 border-b border-amber-100 dark:border-amber-800/30">
                <h2 className="text-sm font-medium text-amber-700 dark:text-amber-400">
                  تنبيه: مخزون منخفض
                </h2>
              </div>
              <div className="px-5 py-3 space-y-2.5">
                {data.lowStockItems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between">
                    <span className="text-sm text-neutral-700 dark:text-neutral-300">
                      {item.product.nameAr}
                    </span>
                    <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
                      {item.quantity} متبقي
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
