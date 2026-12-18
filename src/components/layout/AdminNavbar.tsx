"use client";

import Link from "next/link";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useTranslation } from "@/lib/i18n";
import type { UserRole } from "@/types";
import AccountMenu from "./AccountMenu";
import { Icon } from "./Icons";
import LanguageToggle from "./LanguageToggle";
import NotificationPanel from "./NotificationPanel";

interface NavbarProps {
  userName: string;
  email?: string;
  role: UserRole;
  onMenuClick: () => void;
}

/** Page titles now live in each page's own header (PageShell / portals). */
export default function Navbar({ userName, email, role, onMenuClick }: NavbarProps) {
  const { t } = useTranslation();

  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={t("nav.openMenu")}
        aria-controls="dashboard-sidebar"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-md shadow-primary/10 transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:shadow-black/30 dark:hover:bg-slate-800 md:hidden"
      >
        <Icon name="menu" />
      </button>

      <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />
        <LanguageToggle />
        {role === "admin" && (
          <Link
            href="/complaints"
            className="hidden rounded-full bg-white px-4 py-2 text-xs font-bold text-primary shadow-md shadow-primary/10 transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:shadow-black/30 dark:hover:bg-slate-800 sm:inline-block"
          >
            {t("nav.complaints")}
          </Link>
        )}
        {role === "admin" && <NotificationPanel />}
        <AccountMenu userName={userName} email={email} role={role} />
      </div>
    </header>
  );
}
