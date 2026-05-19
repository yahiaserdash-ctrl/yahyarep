import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}

export function Card({ children, className, padding = true }: CardProps) {
  return (
    <div
      className={cn(
        "bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-sm",
        padding && "p-5",
        className
      )}
    >
      {children}
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: string | number;
  sub?: string;
  className?: string;
}

export function StatsCard({ title, value, sub, className }: StatsCardProps) {
  return (
    <Card className={cn("flex flex-col gap-1", className)}>
      <p className="text-sm text-neutral-500 dark:text-neutral-400">{title}</p>
      <p className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
        {value}
      </p>
      {sub && (
        <p className="text-xs text-neutral-400 dark:text-neutral-500">{sub}</p>
      )}
    </Card>
  );
}
