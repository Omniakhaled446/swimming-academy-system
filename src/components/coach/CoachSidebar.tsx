
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { logoutCoach } from "@/lib/coach/session";

const coachLinks = [
  { label: "Dashboard", href: "/coach", icon: "🏠" },
  { label: "My Table", href: "/coach/schedule", icon: "📅" },
  { label: "Swimmers & Attendance", href: "/coach/swimmers", icon: "🏊" },
  { label: "Payments", href: "/coach/payments", icon: "💳" },
  { label: "Complaints", href: "/coach/complaints", icon: "💬" },
  { label: "My Profile", href: "/coach/profile", icon: "👤" },
];

export default function CoachSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    logoutCoach();
    router.replace("/coach/login");
  }

  return (
    <aside className="flex h-screen w-64 shrink-0 flex-col border-e border-gray-100 bg-white p-5">
      <div className="mb-10">
        <h2 className="text-xl font-bold text-primary">
          Swimming Academy
        </h2>
        <p className="mt-1 text-xs text-gray-400">Coach Portal</p>
      </div>

      <nav className="flex-1 space-y-2">
        {coachLinks.map((link) => {
          const active =
            link.href === "/coach"
              ? pathname === "/coach"
              : pathname.startsWith(link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={twMerge(
                clsx(
                  "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition-colors",
                  active
                    ? "bg-surface font-semibold text-primary"
                    : "text-gray-500 hover:bg-gray-50 hover:text-primary"
                )
              )}
            >
              <span>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="rounded-xl px-4 py-3 text-start text-sm font-semibold text-danger hover:bg-red-50"
      >
        Logout
      </button>
    </aside>
  );
}
