import { ReactNode } from "react";

export const btnPrimary =
  "rounded-xl bg-[#0b5fa5] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#094d87] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5fa5] disabled:cursor-not-allowed disabled:opacity-50";
export const btnOutline =
  "rounded-xl border border-[#0b5fa5] bg-white px-4 py-2 text-sm font-semibold text-[#0b5fa5] transition hover:bg-[#eef6fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b5fa5] disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400 disabled:hover:bg-white";
export const inputCls =
  "w-full rounded-xl border border-[#b9d3e3] bg-white px-3 py-2.5 text-sm text-[#0a3d62] outline-none focus:border-[#0b5fa5] focus:ring-2 focus:ring-[#0b5fa5]/20";

export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="text-3xl font-bold text-[#0a3d62]">{title}</h1>
      {description && <p className="mt-1 text-gray-500">{description}</p>}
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
    <section className={`rounded-2xl bg-white p-5 shadow-sm ring-1 ring-[#d8e8f2] ${className}`}>
      {(title || right) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-bold text-[#0a3d62]">{title}</h2>}
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  gray: "bg-slate-100 text-slate-600",
  blue: "bg-sky-100 text-sky-800",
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
    <div className="overflow-x-auto rounded-2xl ring-1 ring-[#d8e8f2]">
      <table className="w-full min-w-[640px] text-start text-sm text-[#0a3d62]">{children}</table>
    </div>
  );
}
export const th = "bg-[#e8f1f7] px-4 py-3 text-start font-semibold";
export const td = "border-t border-[#e3eef5] px-4 py-3";