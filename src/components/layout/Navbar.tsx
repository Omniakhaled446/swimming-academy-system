"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { Icon } from "./Icons";

interface NavbarProps {
  userName: string;
  role: string;
  onMenuClick: () => void;
  complaintsHref?: string;
}

export default function Navbar({
  userName,
  role,
  onMenuClick,
  complaintsHref = "/complaints",
}: NavbarProps) {
  const pathname = usePathname();

  // swimmer pages show their own title, so only these pages get one here
  const pageTitles: Record<string, string> = {
    "/": "Dashboard",
    "/swimmers": "Swimmers",
    "/coaches": "Coaches",
    "/subscriptions": "Subscriptions",
    "/schedule": "Training Schedule",
    "/complaints": "Complaints",
    "/payments": "Payments",
    "/settings": "Settings",
  };

  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-4 md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="dashboard-sidebar"
          className="rounded-full bg-white px-3 py-1.5 text-primary shadow-sm transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 md:hidden"
        >
          ☰
        </button>
        <h1 className="truncate text-xl font-bold text-primary dark:text-slate-100">
          {pageTitles[pathname]}
        </h1>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <ThemeToggle />

        {/* Complaints: shown in the header of every page */}
        <Link
          href={complaintsHref}
          className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          Complaints
        </Link>

        <button
          type="button"
          className="hidden rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 sm:block"
        >
          AR / EN
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-full bg-white p-2 text-primary shadow-sm transition-colors hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <Icon name="bell" />
          <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div
          title={`${userName} | ${role}`}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary font-bold text-white shadow-sm dark:shadow-black/30"
        >
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}
