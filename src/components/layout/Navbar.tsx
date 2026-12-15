"use client";

import { usePathname } from "next/navigation";
import { extraTitles, menuByRole } from "@/constants/admin-menu";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import type { UserRole } from "@/types";
import AccountMenu from "./AccountMenu";
import LanguageToggle from "./LanguageToggle";
import NotificationPanel from "./NotificationPanel";

interface NavbarProps {
  userName: string;
  email?: string;
  role: UserRole;
  onMenuClick: () => void;
}

export default function Navbar({ userName, email, role, onMenuClick }: NavbarProps) {
  const pathname = usePathname();
  const { t } = useTranslation();

  const candidates: { href: string; labelKey: TranslationKey }[] = [
    ...menuByRole[role],
    ...extraTitles,
  ];

  // Longest matching path wins ("/" only matches exactly).
  const match = candidates
    .filter(
      (item) =>
        pathname === item.href ||
        (item.href !== "/" && pathname.startsWith(`${item.href}/`))
    )
    .sort((a, b) => b.href.length - a.href.length)[0];

  const pageTitle = match ? t(match.labelKey) : t("app.name");

  return (
    <header className="flex min-h-20 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={t("nav.openMenu")}
          aria-controls="dashboard-sidebar"
          className="rounded-xl p-2 text-xl text-primary transition-colors hover:bg-surface md:hidden"
        >
          <span aria-hidden="true">☰</span>
        </button>

        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-primary sm:text-xl">
            {pageTitle}
          </p>
          <p className="mt-1 hidden truncate text-xs text-gray-400 sm:block">
            {t("nav.welcome", { name: userName })}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        <LanguageToggle />
        {role === "admin" && <NotificationPanel />}
        <AccountMenu userName={userName} email={email} role={role} />
      </div>
    </header>
  );
}
