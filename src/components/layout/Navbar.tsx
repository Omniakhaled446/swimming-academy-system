"use client";

import Link from "next/link";
import { useTranslation } from "@/lib/i18n";
import { Icon } from "./Icons";
import LanguageToggle from "./LanguageToggle";

interface NavbarProps {
  userName: string;
  role: string;
  onMenuClick: () => void;
  complaintsHref?: string;
}

/**
 * Header for the coach and swimmer portals. Page titles live in each page's
 * own header, so this bar only holds the menu button and the quick actions.
 */
export default function Navbar({ userName, role, onMenuClick, complaintsHref = "/complaints" }: NavbarProps) {
  const { t } = useTranslation();

  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-4 md:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={t("nav.openMenu")}
        aria-controls="dashboard-sidebar"
        className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm hover:bg-surface md:hidden"
      >
        ☰
      </button>

      <div className="ms-auto flex shrink-0 items-center gap-2 sm:gap-3">
        {/* Complaints: shown in the header of every page */}
        <Link
          href={complaintsHref}
          className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm hover:bg-surface"
        >
          {t("nav.complaints")}
        </Link>

        <LanguageToggle />

        <button type="button" aria-label={t("notif.title")} className="relative rounded-full bg-white p-2 text-primary shadow-sm hover:bg-surface">
          <Icon name="bell" />
          <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div title={`${userName} | ${role}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}