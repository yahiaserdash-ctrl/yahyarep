"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, StatsCard } from "@/components/ui/Card";
import { formatCurrency, formatDate } from "@/lib/utils-client";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import * as XLSX from "xlsx";

type ReportType = "sales" | "top-products" | "top-customers" | "profit-loss";

export default function ReportsPage() {
  const [type, setType] = useState<ReportType>("sales");
  const [from, setFrom] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split("T")[0]
  );
  const [to, setTo] = useState(new Date().toISOString().split("T")[0]);
  const [data, setData] = useState<unknown[]>([]);
  const [profitData, setProfitData] = useState<{
    totalRevenue: number;
    grossRevenue: number;
    totalDiscounts: number;
    orderCount: number;
    averageOrderValue: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchReport = async () => {
    setLoading(true);
    const params = new URLSearchParams({ type, from, to });
    const res = await fetch(`/api/reports?${params}`).then((r) => r.json());
    if (type === "profit-loss") {
      setProfitData(res);
      setData([]);
    } else {
      setData(res);
      setProfitData(null);
    }
    setLoading(false);
  };

  useEffect(() => { fetchReport(); }, [type]);

  const exportExcel = () => {
    if (!data.length) return;
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `report-${type}-${from}-${to}.xlsx`);
  };

  const tabs: { key: ReportType; label: string }[] = [
    { key: "sales", label: "المبيعات" },
    { key: "top-products", label: "أفضل المنتجات" },
    { key: "top-customers", label: "أفضل العملاء" },
    { key: "profit-loss", label: "الأرباح والخسائر" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">التقارير</h1>
        <p className="text-sm text-neutral-500 mt-0.5">تحليل شامل لأداء الشركة</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setType(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
              type === tab.key
                ? "bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-sm font-medium"
                : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Date Filter */}
      <div className="flex items-end gap-3 flex-wrap">
        <Input
          label="من"
          type="date"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
          className="w-40"
        />
        <Input
          label="إلى"
          type="date"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          className="w-40"
        />
        <Button onClick={fetchReport} loading={loading}>
          تطبيق
        </Button>
        {data.length > 0 && (
          <Button variant="secondary" onClick={exportExcel}>
            تصدير Excel
          </Button>
        )}
      </div>

      {/* Report Content */}
      {loading ? (
        <p className="text-center text-neutral-400 text-sm py-12">جاري التحميل...</p>
      ) : (
        <>
          {/* Sales Report */}
          {type === "sales" && data.length > 0 && (
            <div className="space-y-5">
              <Card padding={false} className="p-5">
                <h2 className="text-sm font-medium mb-4">منحنى الإيرادات</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data as { date: string; revenue: number; orders: number }[]}>
                    <XAxis
                      dataKey="date"
                      tickFormatter={(v: string) => {
                        const d = new Date(v);
                        return `${d.getDate()}/${d.getMonth() + 1}`;
                      }}
                      tick={{ fontSize: 11, fill: "#9ca3af" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "#9ca3af" }} axisLine={false} tickLine={false} width={50} />
                    <Tooltip
                      contentStyle={{ background: "#fff", border: "1px solid #e5e5e5", borderRadius: 10, fontSize: 12 }}
                      formatter={(v) => [`${Number(v ?? 0).toLocaleString("ar-IQ")} د.ع`, "الإيرادات"]}
                    />
                    <Bar dataKey="revenue" fill="#1a1a1a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
              <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-neutral-100 dark:border-neutral-800">
                      <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">التاريخ</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الطلبات</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الإيرادات</th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الخصومات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                    {(data as { date: string; orders: number; revenue: number; discounts: number }[]).map((row) => (
                      <tr key={row.date} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                        <td className="px-4 py-3">{formatDate(row.date)}</td>
                        <td className="px-4 py-3">{row.orders}</td>
                        <td className="px-4 py-3 font-medium">{formatCurrency(row.revenue)}</td>
                        <td className="px-4 py-3 text-red-500">{formatCurrency(row.discounts)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Top Products */}
          {type === "top-products" && data.length > 0 && (
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 dark:border-neutral-800">
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">#</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">المنتج</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الكمية</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الإيرادات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {(data as { product?: { nameAr: string }; quantity: number; revenue: number }[]).map((row, i) => (
                    <tr key={i} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                      <td className="px-4 py-3 text-neutral-400">{i + 1}</td>
                      <td className="px-4 py-3 font-medium">{row.product?.nameAr ?? "—"}</td>
                      <td className="px-4 py-3">{row.quantity}</td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(row.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Top Customers */}
          {type === "top-customers" && data.length > 0 && (
            <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-neutral-100 dark:border-neutral-800">
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">#</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">العميل</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">عدد الطلبات</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">إجمالي المشتريات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
                  {(data as { customer?: { name: string; phone: string }; orderCount: number; totalSpent: number }[]).map((row, i) => (
                    <tr key={i} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                      <td className="px-4 py-3 text-neutral-400">{i + 1}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{row.customer?.name ?? "—"}</p>
                        <p className="text-xs text-neutral-400">{row.customer?.phone}</p>
                      </td>
                      <td className="px-4 py-3">{row.orderCount}</td>
                      <td className="px-4 py-3 font-medium">{formatCurrency(row.totalSpent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Profit & Loss */}
          {type === "profit-loss" && profitData && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard title="إجمالي الإيرادات" value={formatCurrency(profitData.totalRevenue)} />
                <StatsCard title="الإيرادات الإجمالية" value={formatCurrency(profitData.grossRevenue)} />
                <StatsCard title="إجمالي الخصومات" value={formatCurrency(profitData.totalDiscounts)} sub="خسارة من التخفيضات" />
                <StatsCard title="متوسط قيمة الطلب" value={formatCurrency(profitData.averageOrderValue)} sub={`${profitData.orderCount} طلب`} />
              </div>
            </div>
          )}

          {data.length === 0 && !profitData && !loading && (
            <p className="text-center text-neutral-400 text-sm py-12">لا توجد بيانات للفترة المحددة</p>
          )}
        </>
      )}
    </div>
  );
}
