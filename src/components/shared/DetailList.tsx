import type { ReactNode } from "react";

export interface DetailItem {
  label: string;
  value: ReactNode;
}

export default function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <div
          key={item.label}
          className="min-w-0 rounded-xl bg-surface/60 p-3 dark:bg-slate-900/80 dark:ring-1 dark:ring-slate-800"
        >
          <dt className="text-xs font-medium text-gray-500 dark:text-slate-400">
            {item.label}
          </dt>
          <dd className="mt-1 break-words text-sm font-semibold text-primary dark:text-slate-100">
            {item.value || "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
