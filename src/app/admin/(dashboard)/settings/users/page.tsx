"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import type { AdminUser } from "@/types";

export default function UsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "SALES_MANAGER" });
  const [error, setError] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    const data = await fetch("/api/admin/users").then((r) => r.json());
    setUsers(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleSave = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("يرجى تعبئة جميع الحقول");
      return;
    }
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const err = await res.json();
      setError(err.error ?? "حدث خطأ");
    } else {
      setModalOpen(false);
      setForm({ name: "", email: "", password: "", role: "SALES_MANAGER" });
      fetchUsers();
    }
    setSaving(false);
  };

  const ROLE_LABELS: Record<string, string> = {
    SUPER_ADMIN: "مدير النظام",
    SALES_MANAGER: "مدير المبيعات",
    INVENTORY_MANAGER: "مدير المخزون",
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin/settings" className="text-sm text-neutral-500 hover:text-neutral-700">
            الإعدادات /
          </Link>
          <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mt-0.5">
            إدارة المستخدمين
          </h1>
        </div>
        <Button onClick={() => setModalOpen(true)}>إضافة مستخدم</Button>
      </div>

      <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 divide-y divide-neutral-100 dark:divide-neutral-800">
        {loading ? (
          <p className="text-center text-neutral-400 text-sm py-8">جاري التحميل...</p>
        ) : users.map((user) => (
          <div key={user.id} className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="font-medium text-neutral-800 dark:text-neutral-200">{user.name}</p>
              <p className="text-xs text-neutral-400 mt-0.5">{user.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={user.isActive ? "success" : "error"}>
                {user.isActive ? "نشط" : "موقوف"}
              </Badge>
              <span className="text-xs text-neutral-500">{ROLE_LABELS[user.role] ?? user.role}</span>
            </div>
          </div>
        ))}
        {!loading && users.length === 0 && (
          <p className="text-center text-neutral-400 text-sm py-8">لا يوجد مستخدمون</p>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="إضافة مستخدم" size="sm">
        <div className="space-y-4">
          <Input label="الاسم" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="البريد الإلكتروني" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="كلمة المرور" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select
            label="الدور"
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            options={[
              { value: "SUPER_ADMIN", label: "مدير النظام" },
              { value: "SALES_MANAGER", label: "مدير المبيعات" },
              { value: "INVENTORY_MANAGER", label: "مدير المخزون" },
            ]}
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>إلغاء</Button>
            <Button loading={saving} onClick={handleSave}>حفظ</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
