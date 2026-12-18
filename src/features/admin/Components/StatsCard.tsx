import Card from "@/components/ui/Card";

interface StatsCardProps {
  title: string;
  value: number;
  description: string;
  icon: string;
}

export default function StatsCard({
  title,
  value,
  description,
  icon,
}: StatsCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-3 text-3xl font-bold text-primary dark:text-slate-100">
            {value.toLocaleString()}
          </p>

          <p className="mt-2 text-xs text-gray-400 dark:text-slate-500">
            {description}
          </p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-2xl dark:bg-slate-800 dark:text-accent">
          <span aria-hidden="true">{icon}</span>
        </div>
      </div>
    </Card>
  );
}
