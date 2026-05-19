"use client";

import { useState, useEffect, useCallback } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { calculateOrderTotal, formatCurrency } from "@/lib/utils-client";
import type { Category, Product, DiscountType, PaymentMethod, Order } from "@/types";

interface OrderItem {
  productId: string;
  product?: Product;
  quantity: number;
  customPrice: number;
}

interface FormErrors {
  name?: string;
  phone?: string;
  address?: string;
  items?: string;
  general?: string;
}

export function OrderForm() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  // Customer fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");

  // Order items
  const [items, setItems] = useState<OrderItem[]>([
    { productId: "", quantity: 1, customPrice: 0 },
  ]);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([""]);

  // Discount
  const [discountType, setDiscountType] = useState<DiscountType>("NONE");
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");

  useEffect(() => {
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json()),
    ]).then(([cats, prods]) => {
      setCategories(cats);
      setProducts(prods);
    });
  }, []);

  const filteredProducts = useCallback(
    (categoryId: string) =>
      products.filter((p) => !categoryId || p.categoryId === categoryId),
    [products]
  );

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find((p) => p.id === productId);
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? { ...item, productId, product, customPrice: product?.basePrice ?? 0 }
          : item
      )
    );
  };

  const handleCategoryChange = (index: number, catId: string) => {
    setSelectedCategory((prev) => prev.map((c, i) => (i === index ? catId : c)));
    setItems((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, productId: "", product: undefined, customPrice: 0 } : item
      )
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { productId: "", quantity: 1, customPrice: 0 }]);
    setSelectedCategory((prev) => [...prev, ""]);
  };

  const removeItem = (index: number) => {
    if (items.length === 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
    setSelectedCategory((prev) => prev.filter((_, i) => i !== index));
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode }),
      });
      if (!res.ok) {
        const err = await res.json();
        setCouponError(err.error ?? "كوبون غير صالح");
      } else {
        const coupon = await res.json();
        setDiscountType(coupon.type);
        setDiscountValue(Number(coupon.value));
      }
    } finally {
      setCouponLoading(false);
    }
  };

  const { totalBefore, totalAfter } = calculateOrderTotal(
    items.filter((i) => i.productId).map((i) => ({
      quantity: i.quantity,
      customPrice: i.customPrice,
    })),
    discountType,
    discountValue
  );

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!name.trim()) errs.name = "الاسم مطلوب";
    if (!phone.trim()) errs.phone = "رقم الهاتف مطلوب";
    if (!address.trim()) errs.address = "العنوان مطلوب";
    if (!items.some((i) => i.productId)) errs.items = "يجب اختيار منتج واحد على الأقل";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setErrors({});

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: { name, phone, address, city },
          items: items
            .filter((i) => i.productId)
            .map((i) => ({
              productId: i.productId,
              quantity: i.quantity,
              customPrice: i.customPrice,
            })),
          paymentMethod,
          discountType,
          discountValue,
          couponCode: discountType === "COUPON" ? couponCode : undefined,
          notes,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        setErrors({ general: err.error ?? "حدث خطأ أثناء تقديم الطلب" });
        return;
      }

      const order = await res.json();
      setCreatedOrder(order);
      setSubmitted(true);
    } catch {
      setErrors({ general: "تعذر الاتصال بالخادم. يرجى المحاولة مجدداً." });
    } finally {
      setLoading(false);
    }
  };

  if (submitted && createdOrder) {
    return <OrderSuccess order={createdOrder} />;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Customer Info */}
      <Card>
        <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-4">
          بيانات العميل
        </h2>
        <div className="space-y-4">
          <Input
            label="الاسم الكامل"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="محمد علي"
            error={errors.name}
            required
          />
          <Input
            label="رقم الهاتف"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="07xxxxxxxxx"
            type="tel"
            error={errors.phone}
            required
          />
          <Input
            label="العنوان التفصيلي"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="الشارع، الحي، المبنى..."
            error={errors.address}
            required
          />
          <Select
            label="المحافظة / المدينة"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="اختر المحافظة"
            options={[
              { value: "بغداد", label: "بغداد" },
              { value: "البصرة", label: "البصرة" },
              { value: "نينوى", label: "نينوى" },
              { value: "أربيل", label: "أربيل" },
              { value: "السليمانية", label: "السليمانية" },
              { value: "كركوك", label: "كركوك" },
              { value: "النجف", label: "النجف" },
              { value: "كربلاء", label: "كربلاء" },
              { value: "الأنبار", label: "الأنبار" },
              { value: "ديالى", label: "ديالى" },
              { value: "صلاح الدين", label: "صلاح الدين" },
              { value: "واسط", label: "واسط" },
              { value: "ميسان", label: "ميسان" },
              { value: "ذي قار", label: "ذي قار" },
              { value: "المثنى", label: "المثنى" },
              { value: "القادسية", label: "القادسية" },
              { value: "بابل", label: "بابل" },
              { value: "دهوك", label: "دهوك" },
            ]}
          />
        </div>
      </Card>

      {/* Products */}
      <Card>
        <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-4">
          المنتجات
        </h2>
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="p-4 rounded-xl border border-neutral-100 dark:border-neutral-800 space-y-3 relative"
            >
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="absolute top-3 left-3 text-neutral-400 hover:text-red-500 text-xs"
                >
                  إزالة
                </button>
              )}
              <Select
                label="الفئة"
                value={selectedCategory[index] || ""}
                onChange={(e) => handleCategoryChange(index, e.target.value)}
                placeholder="اختر الفئة"
                options={categories.map((c) => ({
                  value: c.id,
                  label: c.nameAr,
                }))}
              />
              <Select
                label="المنتج"
                value={item.productId}
                onChange={(e) => handleProductChange(index, e.target.value)}
                placeholder="اختر المنتج"
                options={filteredProducts(selectedCategory[index] || "").map(
                  (p) => ({ value: p.id, label: p.nameAr })
                )}
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="الكمية"
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === index
                          ? { ...it, quantity: parseInt(e.target.value) || 1 }
                          : it
                      )
                    )
                  }
                />
                <Input
                  label="السعر (د.ع)"
                  type="number"
                  min={0}
                  value={item.customPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === index
                          ? { ...it, customPrice: parseFloat(e.target.value) || 0 }
                          : it
                      )
                    )
                  }
                  hint={
                    item.product
                      ? `السعر الأساسي: ${formatCurrency(item.product.basePrice)}`
                      : undefined
                  }
                />
              </div>
            </div>
          ))}
          {errors.items && (
            <p className="text-xs text-red-500">{errors.items}</p>
          )}
          <Button type="button" variant="secondary" size="sm" onClick={addItem}>
            + إضافة منتج آخر
          </Button>
        </div>
      </Card>

      {/* Payment & Discount */}
      <Card>
        <h2 className="text-sm font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wide mb-4">
          الدفع والتخفيض
        </h2>
        <div className="space-y-4">
          <Select
            label="طريقة الدفع"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            options={[
              { value: "CASH", label: "نقداً عند التسليم" },
              { value: "BANK_TRANSFER", label: "تحويل بنكي" },
            ]}
          />
          <Select
            label="نوع التخفيض"
            value={discountType}
            onChange={(e) => {
              setDiscountType(e.target.value as DiscountType);
              setDiscountValue(0);
              setCouponCode("");
              setCouponError("");
            }}
            options={[
              { value: "NONE", label: "بدون تخفيض" },
              { value: "PERCENTAGE", label: "نسبة مئوية (%)" },
              { value: "FIXED", label: "مبلغ ثابت (د.ع)" },
              { value: "COUPON", label: "كوبون خصم" },
            ]}
          />
          {discountType === "PERCENTAGE" && (
            <Input
              label="نسبة الخصم (%)"
              type="number"
              min={0}
              max={100}
              value={discountValue}
              onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
            />
          )}
          {discountType === "FIXED" && (
            <Input
              label="مبلغ الخصم (د.ع)"
              type="number"
              min={0}
              value={discountValue}
              onChange={(e) => setDiscountValue(parseFloat(e.target.value) || 0)}
            />
          )}
          {discountType === "COUPON" && (
            <div className="flex gap-2">
              <Input
                label="رمز الكوبون"
                value={couponCode}
                onChange={(e) => {
                  setCouponCode(e.target.value.toUpperCase());
                  setCouponError("");
                }}
                placeholder="SAVE10"
                error={couponError}
                className="flex-1"
              />
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={applyCoupon}
                  loading={couponLoading}
                  size="md"
                >
                  تطبيق
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Price Summary */}
      <Card>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-neutral-500">المجموع قبل الخصم</span>
            <span className="font-medium">{formatCurrency(totalBefore)}</span>
          </div>
          {totalBefore !== totalAfter && (
            <div className="flex justify-between text-sm">
              <span className="text-red-500">الخصم</span>
              <span className="text-red-500 font-medium">
                - {formatCurrency(totalBefore - totalAfter)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-base font-semibold pt-2 border-t border-neutral-100 dark:border-neutral-800">
            <span>المجموع النهائي</span>
            <span>{formatCurrency(totalAfter)}</span>
          </div>
        </div>
      </Card>

      {/* Notes */}
      <Card>
        <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
          ملاحظات (اختياري)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="أي تفاصيل إضافية..."
          rows={3}
          className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
        />
      </Card>

      {errors.general && (
        <p className="text-sm text-red-500 text-center">{errors.general}</p>
      )}

      <Button
        type="submit"
        size="lg"
        loading={loading}
        className="w-full"
      >
        تأكيد الطلب
      </Button>
    </form>
  );
}

function OrderSuccess({ order }: { order: Order }) {
  const whatsappUrl = order.customer?.phone
    ? buildWhatsAppFromOrder(order)
    : "#";

  const handleDownload = async () => {
    const res = await fetch(`/api/orders/${order.id}/invoice`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${order.id.slice(-8)}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="text-center space-y-6">
      <div className="w-14 h-14 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center mx-auto">
        <svg
          className="w-7 h-7 text-green-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100">
          تم تقديم طلبك بنجاح
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          رقم الطلب:{" "}
          <span className="font-mono font-medium text-neutral-700 dark:text-neutral-300">
            {order.id.slice(-12).toUpperCase()}
          </span>
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Button onClick={handleDownload} variant="primary" size="lg">
          تحميل الفاتورة
        </Button>
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="secondary" size="lg" className="w-full">
            مشاركة عبر واتساب
          </Button>
        </a>
        <a href={`/track/${order.id}`}>
          <Button variant="ghost" size="md" className="w-full">
            تتبع الطلب
          </Button>
        </a>
      </div>
    </Card>
  );
}

function buildWhatsAppFromOrder(order: Order): string {
  const lines = [
    "--- فاتورة طلب ---",
    `رقم الطلب: ${order.id.slice(-8).toUpperCase()}`,
    `التاريخ: ${new Date(order.createdAt).toLocaleDateString("ar-IQ")}`,
    "",
    `الاسم: ${order.customer?.name}`,
    `الهاتف: ${order.customer?.phone}`,
    `العنوان: ${order.customer?.address}`,
    "",
    "المنتجات:",
    ...order.items.map(
      (item) =>
        `- ${item.product?.nameAr ?? "منتج"} x${item.quantity} = ${(item.quantity * Number(item.customPrice)).toLocaleString("ar-IQ")} د.ع`
    ),
    "",
    `المجموع النهائي: ${Number(order.totalAfter).toLocaleString("ar-IQ")} د.ع`,
    `طريقة الدفع: ${order.paymentMethod === "CASH" ? "نقداً عند التسليم" : "تحويل بنكي"}`,
    "",
    "شكراً لتعاملكم معنا",
  ];
  const message = lines.join("\n");
  const phone = order.customer!.phone.replace(/\D/g, "");
  const withCode = phone.startsWith("964")
    ? phone
    : phone.startsWith("0")
    ? "964" + phone.slice(1)
    : "964" + phone;
  return `https://wa.me/${withCode}?text=${encodeURIComponent(message)}`;
}
