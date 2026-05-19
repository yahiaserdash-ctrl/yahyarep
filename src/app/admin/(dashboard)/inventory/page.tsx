"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils-client";

interface InventoryItem {
  id: string;
  quantity: number;
  lowStockThreshold: number;
  product: { nameAr: string; nameEn: string; category?: { nameAr: string } };
  movements: { id: string; type: string; quantity: number; reason?: string; createdAt: string }[];
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; item?: InventoryItem }>({ open: false });
  const [form, setForm] = useState({ type: "IN", quantity: "1", reason: "" });
  const [saving, setSaving] = useState(false);

  const fetchInventory = async () => {
    setLoading(true);
    const data = await fetch("/api/inventory").then((r) => r.json());
    setInventory(data);
    setLoading(false);
  };

  useEffect(() => { fetchInventory(); }, []);

  const handleSave = async () => {
    if (!modal.item) return;
    setSaving(true);
    await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        inventoryId: modal.item.id,
        type: form.type,
        quantity: parseInt(form.quantity),
        reason: form.reason,
      }),
    });
    setSaving(false);
    setModal({ open: false });
    setForm({ type: "IN", quantity: "1", reason: "" });
    fetchInventory();
  };

  const lowStockItems = inventory.filter((i) => i.quantity <= i.lowStockThreshold);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
          إدارة المخزون
        </h1>
        <p className="text-sm text-neutral-500 mt-0.5">
          {inventory.length} منتج · {lowStockItems.length} منخفض المخزون
        </p>
      </div>

      {lowStockItems.length > 0 && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-4">
          <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">
            تنبيه: المنتجات التالية تحتاج إعادة تخزين
          </p>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map((item) => (
              <span
                key={item.id}
                className="text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-full"
              >
                {item.product.nameAr} ({item.quantity})
              </span>
            ))}
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-center text-neutral-400 text-sm py-12">جاري التحميل...</p>
      ) : (
        <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800">
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">المنتج</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الفئة</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">الكمية</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">آخر تحركات</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-neutral-500 uppercase">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {inventory.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-neutral-800 dark:text-neutral-200">{item.product.nameAr}</p>
                    <p className="text-xs text-neutral-400">{item.product.nameEn}</p>
                  </td>
                  <td className="px-4 py-3 text-neutral-500 text-xs">{item.product.category?.nameAr}</td>
                  <td className="px-4 py-3">
                    <Badge variant={item.quantity <= item.lowStockThreshold ? "error" : "success"}>
                      {item.quantity} قطعة
                    </Badge>
                    <p className="text-xs text-neutral-400 mt-0.5">حد التنبيه: {item.lowStockThreshold}</p>
                  </td>
                  <td className="px-4 py-3">
                    {item.movements.slice(0, 2).map((m) => (
                      <div key={m.id} className="flex items-center gap-1.5 text-xs">
                        <span className={m.type === "IN" ? "text-green-600" : m.type === "OUT" ? "text-red-500" : "text-blue-500"}>
                          {m.type === "IN" ? "+" : m.type === "OUT" ? "-" : "~"}{m.quantity}
                        </span>
                        <span className="text-neutral-400">{formatDateTime(m.createdAt)}</span>
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-3">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => { setModal({ open: true, item }); setForm({ type: "IN", quantity: "1", reason: "" }); }}
                    >
                      تحديث
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        title={`تحديث مخزون: ${modal.item?.product.nameAr}`}
        size="sm"
      >
        <div className="space-y-4">
          <Select
            label="نوع العملية"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={[
              { value: "IN", label: "إضافة مخزون" },
              { value: "OUT", label: "سحب مخزون" },
              { value: "ADJUSTMENT", label: "تعديل" },
            ]}
          />
          <Input
            label="الكمية"
            type="number"
            min={1}
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <Input
            label="السبب (اختياري)"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder="مثل: استلام شحنة جديدة"
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setModal({ open: false })}>إلغاء</Button>
            <Button loading={saving} onClick={handleSave}>حفظ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
