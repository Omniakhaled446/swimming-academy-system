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
      className="rounded-xl border border-gray-200 px-3 py-2 text-xs font-semibold text-primary transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
    >
      {isRTL ? "English" : "العربية"}
    </button>
  );
}
