"use client";

// Same look as the team's shared header (components/layout/Navbar)

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCurrentCoach } from "@/lib/coach/session";

const pageTitles: Record<string, string> = {
  "/coach": "Dashboard",
  "/coach/schedule": "My Sessions",
  "/coach/swimmers": "Swimmers",
  "/coach/payments": "Payments",
  "/coach/complaints": "Complaints",
  "/coach/profile": "My Profile",
};

export default function CoachNavbar({
  onMenuClick,
}: {
  onMenuClick: () => void;
}) {
  const pathname = usePathname();
  const coach = useCurrentCoach();
  const name = coach?.fullName ?? "Coach";

  return (
    <header className="flex h-20 items-center justify-between gap-3 border-b border-gray-100 bg-white px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onMenuClick}
          className="rounded-xl p-2 text-xl text-primary hover:bg-surface lg:hidden"
        >
          ☰
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-primary">
            {pageTitles[pathname] ?? "Swimming Academy"}
          </h1>
          <p className="mt-1 hidden text-xs text-gray-400 sm:block">
            Welcome back to your dashboard
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 sm:gap-4">
        {/* Complaints: shown on every coach page.
            They will be saved once the database is connected. */}
        <Link
          href="/coach/complaints"
          aria-label="Complaints"
          className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-primary hover:bg-surface"
        >
          <span>💬</span>
          <span className="hidden md:inline">Complaints</span>
        </Link>

        <button
          type="button"
          className="hidden rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-primary hover:bg-surface sm:block"
        >
          AR / EN
        </button>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl p-2 text-xl hover:bg-surface"
        >
          🔔
          <span className="absolute end-1 top-1 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div className="flex items-center gap-3 border-s border-gray-100 ps-2 sm:ps-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface font-bold text-primary">
            {name.charAt(0).toUpperCase()}
          </div>

          <div className="hidden md:block">
            <p className="text-sm font-bold text-primary">{name}</p>
            <p className="text-xs text-gray-400">Coach</p>
          </div>
        </div>
      </div>
    </header>
  );
}
