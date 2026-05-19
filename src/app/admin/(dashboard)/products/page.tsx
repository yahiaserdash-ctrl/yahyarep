"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Card } from "@/components/ui/Card";
import { formatCurrency } from "@/lib/utils-client";
import type { Product, Category } from "@/types";

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    nameAr: "",
    nameEn: "",
    basePrice: "",
    categoryId: "",
    initialStock: "0",
    lowStockThreshold: "10",
  });

  const fetchData = async () => {
    setLoading(true);
    const [p, c] = await Promise.all([
      fetch("/api/products").then((r) => r.json()),
      fetch("/api/categories").then((r) => r.json()),
    ]);
    setProducts(p);
    setCategories(c);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async () => {
    if (!form.nameAr || !form.nameEn || !form.basePrice || !form.categoryId) return;
    setSaving(true);
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        basePrice: parseFloat(form.basePrice),
        initialStock: parseInt(form.initialStock),
        lowStockThreshold: parseInt(form.lowStockThreshold),
      }),
    });
    setSaving(false);
    setModalOpen(false);
    setForm({ nameAr: "", nameEn: "", basePrice: "", categoryId: "", initialStock: "0", lowStockThreshold: "10" });
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
            المنتجات
          </h1>
          <p className="text-sm text-neutral-500 mt-0.5">{products.length} منتج</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>إضافة منتج</Button>
      </div>

      {loading ? (
        <p className="text-neutral-400 text-sm text-center py-12">جاري التحميل...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <Card key={product.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-neutral-900 dark:text-neutral-100">
                    {product.nameAr}
                  </p>
                  <p className="text-xs text-neutral-400 mt-0.5">{product.nameEn}</p>
                  <p className="text-xs text-neutral-500 mt-1">
                    {product.category?.nameAr}
                  </p>
                </div>
                <span className="text-sm font-semibold text-neutral-700 dark:text-neutral-300">
                  {formatCurrency(Number(product.basePrice))}
                </span>
              </div>
              {product.inventory && (
                <div className="mt-3 flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      product.inventory.quantity <= product.inventory.lowStockThreshold
                        ? "bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400"
                        : "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                    }`}
                  >
                    {product.inventory.quantity} قطعة
                  </span>
                </div>
              )}
            </Card>
          ))}
          {products.length === 0 && (
            <p className="text-neutral-400 text-sm col-span-3 text-center py-8">
              لا توجد منتجات. أضف منتجاً الآن.
            </p>
          )}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إضافة منتج جديد"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="الاسم بالعربي"
            value={form.nameAr}
            onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
            placeholder="منتج الألومنيوم"
          />
          <Input
            label="الاسم بالإنجليزي"
            value={form.nameEn}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            placeholder="Aluminum Product"
          />
          <Select
            label="الفئة"
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            options={categories.map((c) => ({ value: c.id, label: c.nameAr }))}
            placeholder="اختر الفئة"
          />
          <Input
            label="السعر الأساسي (د.ع)"
            type="number"
            min={0}
            value={form.basePrice}
            onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="الكمية الابتدائية"
              type="number"
              min={0}
              value={form.initialStock}
              onChange={(e) => setForm({ ...form, initialStock: e.target.value })}
            />
            <Input
              label="حد تنبيه المخزون"
              type="number"
              min={0}
              value={form.lowStockThreshold}
              onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })}
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              إلغاء
            </Button>
            <Button loading={saving} onClick={handleSave}>
              حفظ
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
