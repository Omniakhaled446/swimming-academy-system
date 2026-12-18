import type { ReactNode } from "react";

export interface DetailItem {
  label: string;
  value: ReactNode;
}

export default function DetailList({ items }: { items: DetailItem[] }) {
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 rounded-xl bg-surface/60 p-3">
          <dt className="text-xs font-medium text-gray-500">{item.label}</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-primary">
            {item.value || "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
