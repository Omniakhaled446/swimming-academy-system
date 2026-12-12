"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
}

interface SidebarProps {
  items: SidebarItem[];
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({
  items,
  isOpen,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  // Close the mobile menu when the route changes.
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        id="dashboard-sidebar"
       className={twMerge(
  clsx(
    "fixed inset-y-0 start-0 z-50 flex h-screen w-64",
    "shrink-0 flex-col border-e border-gray-100 bg-white p-5",
    "transition-transform duration-300 ease-in-out",
    "md:static md:z-auto md:translate-x-0",
    "md:rtl:translate-x-0 md:ltr:translate-x-0",
    isOpen
      ? "translate-x-0"
      : "rtl:translate-x-full ltr:-translate-x-full"
  )
)}
      >
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary">
              Swimming Academy
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Management System
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-surface md:hidden"
          >
            ×
          </button>
        </div>

        <nav className="flex-1 space-y-2">
          {items.map((item) => {
            const isActive =
  pathname === item.href ||
  (item.href !== "/" && pathname.startsWith(`${item.href}/`));

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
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
                <span aria-hidden="true">{item.icon}</span>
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
    </>
  );
}