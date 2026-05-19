"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils-client";
import Link from "next/link";

interface CustomerRow {
  id: string;
  name: string;
  phone: string;
  address: string;
  city?: string;
  createdAt: string;
  _count: { orders: number };
  totalSpent: number;
  lastOrderDate?: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), ...(search && { search }) });
    const data = await fetch(`/api/customers?${params}`).then((r) => r.json());
    setCustomers(data.customers);
    setTotal(data.total);
    setTotalPages(data.totalPages);
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">سجل العملاء</h1>
          <p className="text-sm text-neutral-500 mt-0.5">{total} عميل</p>
        </div>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="بحث بالاسم أو رقم الهاتف"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="max-w-xs"
        />
      </div>

      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-100 dark:border-neutral-800">
              <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">العميل</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">المحافظة</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الطلبات</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">إجمالي المشتريات</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">آخر طلب</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-neutral-400">جاري التحميل...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-neutral-400">لا توجد بيانات</td></tr>
            ) : customers.map((c) => (
              <tr key={c.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                <td className="px-4 py-3">
                  <p className="font-medium text-neutral-800 dark:text-neutral-200">{c.name}</p>
                  <p className="text-xs text-neutral-400">{c.phone}</p>
                </td>
                <td className="px-4 py-3 text-neutral-500 text-xs">{c.city ?? "—"}</td>
                <td className="px-4 py-3 font-medium text-neutral-700 dark:text-neutral-300">{c._count.orders}</td>
                <td className="px-4 py-3 font-medium text-neutral-700 dark:text-neutral-300">{formatCurrency(c.totalSpent)}</td>
                <td className="px-4 py-3 text-xs text-neutral-400">
                  {c.lastOrderDate ? formatDate(c.lastOrderDate) : "—"}
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/customers/${c.id}`}>
                    <Button variant="ghost" size="sm">عرض</Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100 dark:border-neutral-800">
            <Button variant="ghost" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>السابق</Button>
            <span className="text-sm text-neutral-500">{page} / {totalPages}</span>
            <Button variant="ghost" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>التالي</Button>
          </div>
        )}
      </div>
    </div>
  );
}
