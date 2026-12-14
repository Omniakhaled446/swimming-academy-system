"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavbarProps {
  userName: string;
  role: string;
  onMenuClick: () => void;
}

export default function Navbar({
  userName,
  role,
  onMenuClick,
}: NavbarProps) {
  const pathname = usePathname();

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

  const pageTitle =
  pageTitles[pathname] ||
  Object.entries(pageTitles).find(
    ([path]) => path !== "/" && pathname.startsWith(`${path}/`)
  )?.[1] ||
  "Swimming Academy";
  return (
    <header className="flex min-h-20 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="dashboard-sidebar"
          className="rounded-xl p-2 text-xl text-primary transition-colors hover:bg-surface md:hidden"
        >
          ☰
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-primary sm:text-xl">
            {pageTitle}
          </h1>
          <p className="mt-1 hidden text-xs text-gray-400 sm:block">
            Welcome back to your dashboard
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        {/* Complaints: shown in the header of every page */}
        <Link
          href="/complaints"
          aria-label="Complaints"
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-2 py-2 text-sm font-semibold text-primary hover:bg-surface sm:px-3"
        >
          <span>💬</span>
          <span className="hidden md:inline">Complaints</span>
        </Link>

        <button
          type="button"
          className="rounded-xl border border-gray-200 px-2 py-2 text-xs font-semibold text-primary hover:bg-surface sm:px-3 sm:text-sm"
        >
          AR / EN
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2 text-lg hover:bg-surface sm:text-xl"
        >
          🔔
          <span className="absolute end-1 top-1 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div className="flex items-center gap-2 border-s border-gray-100 ps-2 sm:gap-3 sm:ps-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface font-bold text-primary sm:h-10 sm:w-10">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-bold text-primary">
              {userName}
            </p>
            <p className="text-xs text-gray-400">{role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}