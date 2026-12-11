"use client";

import { usePathname } from "next/navigation";

interface NavbarProps {
  userName: string;
  role: string;
}

export default function Navbar({ userName, role }: NavbarProps) {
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

  const pageTitle = pageTitles[pathname] || "Swimming Academy";

  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-100 bg-white px-6">
      <div>
        <h1 className="text-xl font-bold text-primary">
          {pageTitle}
        </h1>
        <p className="mt-1 text-xs text-gray-400">
          Welcome back to your dashboard
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-primary hover:bg-surface"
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

        <div className="flex items-center gap-3 border-s border-gray-100 ps-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface font-bold text-primary">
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