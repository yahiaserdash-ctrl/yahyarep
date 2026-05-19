"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { OrderStatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDateTime } from "@/lib/utils-client";
import { Modal } from "@/components/ui/Modal";
import Link from "next/link";
import type { Order, OrderStatus } from "@/types";

const STATUS_OPTIONS = [
  { value: "", label: "جميع الحالات" },
  { value: "NEW", label: "جديد" },
  { value: "PENDING", label: "معلق" },
  { value: "PROCESSING", label: "قيد التجهيز" },
  { value: "SHIPPING", label: "في الطريق" },
  { value: "DELIVERED", label: "تم التسليم" },
  { value: "CANCELLED", label: "ملغى" },
];

const PAYMENT_OPTIONS = [
  { value: "", label: "جميع طرق الدفع" },
  { value: "CASH", label: "نقداً" },
  { value: "BANK_TRANSFER", label: "تحويل بنكي" },
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [statusModal, setStatusModal] = useState<{
    open: boolean;
    orderId: string;
    currentStatus: OrderStatus;
  }>({ open: false, orderId: "", currentStatus: "NEW" });
  const [newStatus, setNewStatus] = useState<OrderStatus>("NEW");
  const [statusNote, setStatusNote] = useState("");
  const [statusLoading, setStatusLoading] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      ...(search && { search }),
      ...(status && { status }),
      ...(payment && { payment }),
      ...(from && { from }),
      ...(to && { to }),
    });

    const res = await fetch(`/api/orders?${params}`);
    const data = await res.json();
    setOrders(data.orders);
    setTotal(data.total);
    setTotalPages(data.totalPages);
    setLoading(false);
  }, [page, search, status, payment, from, to]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const openStatusModal = (order: Order) => {
    setStatusModal({ open: true, orderId: order.id, currentStatus: order.status });
    setNewStatus(order.status);
    setStatusNote("");
  };

  const handleStatusChange = async () => {
    setStatusLoading(true);
    await fetch(`/api/orders/${statusModal.orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus, note: statusNote }),
    });
    setStatusLoading(false);
    setStatusModal({ open: false, orderId: "", currentStatus: "NEW" });
    fetchOrders();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          إدارة الطلبات
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">{total} طلب</p>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleSearch}
        className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-4 space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          <Input
            placeholder="بحث باسم العميل أو هاتفه أو رقم الطلب"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={STATUS_OPTIONS}
            placeholder=""
          />
          <Select
            value={payment}
            onChange={(e) => setPayment(e.target.value)}
            options={PAYMENT_OPTIONS}
            placeholder=""
          />
          <div className="flex gap-2">
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="من"
            />
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="إلى"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" size="sm">
            بحث
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setSearch("");
              setStatus("");
              setPayment("");
              setFrom("");
              setTo("");
              setPage(1);
            }}
          >
            مسح
          </Button>
        </div>
      </form>

      {/* Table */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800">
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  رقم الطلب
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  العميل
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  الحالة
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  الدفع
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  المجموع
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  التاريخ
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase tracking-wide">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    جاري التحميل...
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-neutral-400">
                    لا توجد طلبات
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-neutral-600 dark:text-neutral-400">
                      {order.id.slice(-8).toUpperCase()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-neutral-800 dark:text-neutral-200">
                        {order.customer?.name}
                      </p>
                      <p className="text-xs text-neutral-400">{order.customer?.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400">
                      {order.paymentMethod === "CASH" ? "نقداً" : "تحويل"}
                    </td>
                    <td className="px-4 py-3 font-medium text-neutral-800 dark:text-neutral-200">
                      {formatCurrency(Number(order.totalAfter))}
                    </td>
                    <td className="px-4 py-3 text-xs text-neutral-400">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Link href={`/admin/orders/${order.id}`}>
                          <Button variant="ghost" size="sm">
                            عرض
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openStatusModal(order)}
                        >
                          الحالة
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-neutral-100 dark:border-neutral-800">
            <Button
              variant="ghost"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              السابق
            </Button>
            <span className="text-sm text-neutral-500">
              {page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              التالي
            </Button>
          </div>
        )}
      </div>

      {/* Status Change Modal */}
      <Modal
        open={statusModal.open}
        onClose={() => setStatusModal({ open: false, orderId: "", currentStatus: "NEW" })}
        title="تغيير حالة الطلب"
        size="sm"
      >
        <div className="space-y-4">
          <Select
            label="الحالة الجديدة"
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
            options={STATUS_OPTIONS.filter((s) => s.value !== "").map((s) => ({
              value: s.value,
              label: s.label,
            }))}
          />
          <Input
            label="ملاحظة (اختياري)"
            value={statusNote}
            onChange={(e) => setStatusNote(e.target.value)}
            placeholder="سبب التغيير..."
          />
          <div className="flex gap-2 justify-end">
            <Button
              variant="ghost"
              onClick={() => setStatusModal({ open: false, orderId: "", currentStatus: "NEW" })}
            >
              إلغاء
            </Button>
            <Button
              variant="primary"
              loading={statusLoading}
              onClick={handleStatusChange}
            >
              حفظ
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
