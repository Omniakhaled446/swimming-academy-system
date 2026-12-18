import { ReactNode } from "react";
import { Icon, IconName } from "@/components/layout/Icons";

export const btnPrimary =
  "rounded-full bg-secondary px-5 py-2 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-accent dark:text-[#070d19] dark:hover:bg-sky-400 dark:focus-visible:outline-accent";
export const btnOutline =
  "rounded-full border border-sky-200 bg-white px-5 py-2 text-center text-sm font-semibold text-secondary transition hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-white dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white dark:disabled:text-slate-600 dark:disabled:hover:bg-[#0f172a]";
export const inputCls =
  "w-full rounded-xl border border-sky-100 bg-sky-50/70 px-4 py-2.5 text-sm text-primary outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-accent dark:focus:ring-accent/25";
const card =
  "rounded-2xl bg-white shadow-[0_6px_24px_-10px_rgba(19,124,156,0.25)] ring-1 ring-sky-100/80 dark:bg-[#0f172a] dark:shadow-black/40 dark:ring-slate-800";

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-primary dark:text-slate-100">{title}</h1>
      {description && (
        <p className="mt-0.5 text-sm text-gray-500 dark:text-slate-400">{description}</p>
      )}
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
          {title && (
            <h2 className="text-base font-bold text-primary dark:text-slate-100">{title}</h2>
          )}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: IconName;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className={`${card} p-4`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-secondary dark:bg-slate-800 dark:text-accent">
        <Icon name={icon} />
      </span>
      <p className="mt-3 text-2xl font-bold text-primary dark:text-slate-100">{value}</p>
      <p className="text-sm font-semibold text-primary/70 dark:text-slate-300">{label}</p>
      {hint && <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}

const tones = {
  green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-500/30",
  amber: "bg-orange-100 text-orange-700 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30",
  red: "bg-red-100 text-red-600 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-1 dark:ring-rose-500/30",
  gray: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:ring-1 dark:ring-slate-700",
  blue: "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-1 dark:ring-sky-500/30",
};
export function Badge({
  tone = "gray",
  children,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function TableWrap({ children }: { children: ReactNode }) {
  return (
    <div className={`${card} overflow-x-auto px-2`}>
      <table className="w-full min-w-[560px] text-start text-sm text-primary dark:text-slate-200">
        {children}
      </table>
    </div>
  );
}
export const th = "px-4 py-3 text-start text-xs font-bold text-primary/70 dark:text-slate-400";
export const td = "border-t border-sky-100 px-4 py-3 dark:border-slate-800";
