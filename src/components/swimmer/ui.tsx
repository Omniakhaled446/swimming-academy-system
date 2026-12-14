import { ReactNode } from "react";
import { Icon, IconName } from "@/components/layout/Icons";

export const btnPrimary =
  "rounded-full bg-secondary px-5 py-2 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50";
export const btnOutline =
  "rounded-full border border-sky-200 bg-white px-5 py-2 text-center text-sm font-semibold text-secondary transition hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-white";
export const inputCls =
  "w-full rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-2.5 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20";
const card = "rounded-2xl bg-white shadow-[0_6px_24px_-10px_rgba(19,124,156,0.25)] ring-1 ring-sky-100/80";

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">{title}</h1>
      {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
    </div>
  );
}

export function Panel({
  title,
  right,
  children,
  className = "",
}: {
  title?: string;
  right?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${card} p-5 ${className}`}>
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-base font-bold text-primary">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ icon, label, value, hint }: { icon: IconName; label: string; value: string | number; hint?: string }) {
  return (
    <div className={`${card} p-4`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-secondary">
        <Icon name={icon} />
      </span>
      <p className="mt-3 text-2xl font-bold text-primary">{value}</p>
      <p className="text-sm font-semibold text-primary/70">{label}</p>
      {hint && <p className="mt-1 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

const tones = {
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-orange-100 text-orange-700",
  red: "bg-red-100 text-red-600",
  gray: "bg-slate-100 text-slate-600",
  blue: "bg-sky-100 text-sky-700",
};
export function Badge({ tone = "gray", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className={`${card} overflow-x-auto px-2`}>
      <table className="w-full min-w-[560px] text-start text-sm text-primary">{children}</table>
    </div>
  );
}
export const th = "px-4 py-3 text-start text-xs font-bold text-primary/70";
export const td = "border-t border-sky-100 px-4 py-3";