"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import Link from "next/link";

export default function SettingsPage() {
  const [companyName, setCompanyName] = useState("");
  const [companyPhone, setCompanyPhone] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/settings").then((r) => r.json()).then((data) => {
      setCompanyName(data.companyName ?? "");
      setCompanyPhone(data.companyPhone ?? "");
      setCompanyAddress(data.companyAddress ?? "");
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyName, companyPhone, companyAddress }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100">الإعدادات</h1>
        <p className="text-sm text-neutral-500 mt-0.5">إعدادات النظام والشركة</p>
      </div>

      <Card>
        <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-4">بيانات الشركة</h2>
        <div className="space-y-4">
          <Input
            label="اسم الشركة"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="شركة ..."
          />
          <Input
            label="رقم الهاتف"
            value={companyPhone}
            onChange={(e) => setCompanyPhone(e.target.value)}
            placeholder="07xxxxxxxxx"
          />
          <Input
            label="العنوان"
            value={companyAddress}
            onChange={(e) => setCompanyAddress(e.target.value)}
            placeholder="بغداد، شارع ..."
          />
          <div className="flex items-center gap-3">
            <Button loading={saving} onClick={handleSave}>
              حفظ
            </Button>
            {saved && (
              <span className="text-sm text-green-600 dark:text-green-400">تم الحفظ</span>
            )}
          </div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              إدارة المستخدمين
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">إضافة وتعديل حسابات المديرين</p>
          </div>
          <Link href="/admin/settings/users">
            <Button variant="secondary" size="sm">إدارة</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
