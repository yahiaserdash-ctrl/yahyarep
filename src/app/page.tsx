import { OrderForm } from "@/components/order/OrderForm";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
            تقديم طلب جديد
          </h1>
          <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">
            يرجى تعبئة جميع الحقول المطلوبة
          </p>
        </div>
        <OrderForm />
      </div>
    </main>
  );
}
