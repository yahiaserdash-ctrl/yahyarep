"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card } from "@/components/ui/Card";

interface ChartDataPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface SalesChartProps {
  data: ChartDataPoint[];
}

const formatDate = (dateStr: string) => {
  const d = new Date(dateStr);
  return `${d.getDate()}/${d.getMonth() + 1}`;
};

const formatRevenue = (value: number) =>
  value >= 1000000
    ? `${(value / 1000000).toFixed(1)}M`
    : value >= 1000
    ? `${(value / 1000).toFixed(0)}K`
    : String(value);

export function SalesChart({ data }: SalesChartProps) {
  return (
    <Card padding={false} className="p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
          منحنى المبيعات
        </h2>
        <span className="text-xs text-neutral-400">آخر 14 يوم</span>
      </div>
      {data.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-sm text-neutral-400">
          لا توجد بيانات
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1a1a1a" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#1a1a1a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              tickFormatter={formatDate}
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatRevenue}
              tick={{ fontSize: 11, fill: "#9ca3af" }}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "#fff",
                border: "1px solid #e5e5e5",
                borderRadius: 10,
                fontSize: 12,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
              formatter={(value, name) => {
                const v = Number(value ?? 0);
                return [
                  name === "revenue"
                    ? `${v.toLocaleString("ar-IQ")} د.ع`
                    : `${v} طلب`,
                  name === "revenue" ? "الإيرادات" : "الطلبات",
                ];
              }}
              labelFormatter={(label) =>
                new Date(label).toLocaleDateString("ar-IQ", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })
              }
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#1a1a1a"
              strokeWidth={1.5}
              fill="url(#revenueGrad)"
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
