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
      className="rounded-full bg-white px-4 py-2 text-xs font-bold shadow-md shadow-primary/10 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span dir="ltr">
        <span className={isRTL ? "text-secondary" : "text-gray-400"}>AR</span>
        <span className="text-gray-400"> / </span>
        <span className={isRTL ? "text-gray-400" : "text-secondary"}>EN</span>
      </span>
    </button>
  );
}
