"use client";

import { clsx } from "clsx";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsProps<T extends string> {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  label?: string;
}

export default function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  label,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex gap-1 overflow-x-auto rounded-xl border border-gray-100 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-black/30"
    >
      {tabs.map((tab) => {
        const selected = tab.id === active;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={clsx(
              "flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent",
              selected
                ? "bg-primary text-white dark:bg-accent dark:text-[#070d19]"
                : "text-gray-500 hover:bg-surface hover:text-primary dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
            )}
          >
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={clsx(
                  "rounded-full px-2 py-0.5 text-xs",
                  selected
                    ? "bg-white/20 text-white dark:bg-[#070d19]/20 dark:text-[#070d19]"
                    : "bg-surface text-primary dark:bg-slate-800 dark:text-slate-300"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
