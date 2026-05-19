import { Sidebar } from "@/components/admin/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <Sidebar />
      <main className="mr-60 min-h-screen">
        <div className="max-w-screen-xl mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
