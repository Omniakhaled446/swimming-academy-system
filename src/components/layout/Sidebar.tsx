"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
}

interface SidebarProps {
  items: SidebarItem[];
}

export default function Sidebar({ items }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={twMerge(
        clsx(
          "flex h-screen w-64 shrink-0 flex-col",
          "border-e border-gray-100 bg-white p-5"
        )
      )}
    >
      <div className="mb-10">
        <h2 className="text-xl font-bold text-primary">
          Swimming Academy
        </h2>
        <p className="mt-1 text-xs text-gray-400">
          Management System
        </p>
      </div>

      <nav className="flex-1 space-y-2">
        {items.map((item) => {
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={twMerge(
                clsx(
                  "flex items-center gap-3 rounded-xl px-4 py-3",
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "bg-surface text-primary"
                    : "text-gray-500 hover:bg-gray-50 hover:text-primary"
                )
              )}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <button
        type="button"
        className="rounded-xl px-4 py-3 text-start text-sm font-semibold text-danger transition-colors hover:bg-red-50"
      >
        Logout
      </button>
    </aside>
  );
}