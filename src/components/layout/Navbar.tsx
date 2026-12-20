"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useTranslation } from "@/lib/i18n";
import type { UserRole } from "@/types";
import AccountMenu from "./AccountMenu";
import { Icon } from "./Icons";
import LanguageToggle from "./LanguageToggle";

interface NavbarProps {
  userName: string;
  /** Translated role label (kept for the sidebar; not used here any more). */
  role: string;
  /** The account's real role, used by the account menu. */
  userRole: UserRole;
  email?: string;
  onMenuClick: () => void;
  complaintsHref?: string;
  profileHref?: string;
  /** When set, the bell links here. Leave it out and no bell is shown (nothing to open). */
  notificationsHref?: string;
  /** A ready-made bell (e.g. the coach's dropdown). Wins over notificationsHref. */
  notificationSlot?: ReactNode;
}

/**
 * Header for the coach and swimmer portals. Page titles live in each page's
 * own header, so this bar only holds the menu button and the quick actions.
 */
export default function Navbar({
  userName,
  userRole,
  email,
  onMenuClick,
  complaintsHref = "/complaints",
  profileHref,
  notificationsHref,
  notificationSlot,
}: NavbarProps) {
  const { t } = useTranslation();

  return (
    <header className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4 sm:pt-4 md:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={t("nav.openMenu")}
        aria-controls="dashboard-sidebar"
        className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 md:hidden"
      >
        ☰
      </button>

      <div className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-1.5 sm:gap-3">
        {/* Dark / light mode switch: shown in the header of every page */}
        <ThemeToggle />

        {/* Complaints: shown in the header of every page */}
        <Link
          href={complaintsHref}
          className="whitespace-nowrap rounded-full bg-white px-2.5 py-1.5 text-xs font-bold text-primary shadow-sm hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:px-3"
        >
          {t("nav.complaints")}
        </Link>

        <LanguageToggle />

        {notificationSlot}

        {!notificationSlot && notificationsHref && (
          <Link
            href={notificationsHref}
            aria-label={t("notif.title")}
            className="relative rounded-full bg-white p-2 text-primary shadow-sm hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Icon name="bell" />
          </Link>
        )}

        <AccountMenu userName={userName} email={email} role={userRole} profileHref={profileHref} />
      </div>
    </header>
  );
}
