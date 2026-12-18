"use client";

import { useTranslation } from "@/lib/i18n";

export default function LanguageToggle() {
  const { isRTL, toggleLanguage, t } = useTranslation();

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t("common.switchLanguage")}
      title={t("common.switchLanguage")}
      className="rounded-full bg-white px-4 py-2 text-xs font-bold shadow-md shadow-primary/10 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent dark:bg-slate-900 dark:shadow-black/30 dark:hover:bg-slate-800"
    >
      <span dir="ltr">
        <span
          className={
            isRTL
              ? "text-secondary dark:text-accent"
              : "text-gray-400 dark:text-slate-500"
          }
        >
          AR
        </span>
        <span className="text-gray-400 dark:text-slate-600"> / </span>
        <span
          className={
            isRTL
              ? "text-gray-400 dark:text-slate-500"
              : "text-secondary dark:text-accent"
          }
        >
          EN
        </span>
      </span>
    </button>
  );
}
