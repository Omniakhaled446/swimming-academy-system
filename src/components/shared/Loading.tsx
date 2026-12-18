"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useTranslation } from "@/lib/i18n";

export interface LoadingProps {
  label?: string;
  fullPage?: boolean;
  className?: string;
}

export default function Loading({ label, fullPage = false, className }: LoadingProps) {
  const { t } = useTranslation();
  const text = label ?? t("common.loading");

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={text}
      className={twMerge(
        clsx(
          "flex flex-col items-center justify-center gap-3 py-10",
          fullPage && "min-h-[60vh]",
          className
        )
      )}
    >
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-secondary dark:border-slate-700 dark:border-t-accent"
      />

      <p className="text-sm font-medium text-gray-500 dark:text-slate-400">{text}</p>
    </div>
  );
}
