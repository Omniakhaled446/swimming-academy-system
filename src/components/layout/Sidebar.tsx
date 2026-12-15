"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { MenuItem } from "@/constants/admin-menu";
import { useAcademy } from "@/features/academy/store";
import { logout } from "@/features/auth/session";
import { useTranslation } from "@/lib/i18n";

interface SidebarProps {
  items: MenuItem[];
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ items, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { settings } = useAcademy();

  // Close the mobile menu when the route changes.
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label={t("nav.closeMenu")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={twMerge(
          clsx(
            "fixed inset-y-0 start-0 z-50 flex h-screen w-64",
            "shrink-0 flex-col overflow-y-auto border-e border-gray-100 bg-white p-5",
            "transition-transform duration-300 ease-in-out",
            "md:sticky md:top-0 md:z-auto",
            "md:rtl:translate-x-0 md:ltr:translate-x-0",
            isOpen ? "translate-x-0" : "rtl:translate-x-full ltr:-translate-x-full"
          )
        )}
      >
        <div className="mb-10 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-primary">
              {settings.academyName}
            </h2>
            <p className="mt-1 text-xs text-gray-400">{t("app.subtitle")}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("nav.closeMenu")}
            className="rounded-lg px-2 py-1 text-xl text-gray-500 hover:bg-surface md:hidden"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <nav aria-label={t("nav.main")} className="flex-1 space-y-2">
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
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-6 rounded-xl px-4 py-3 text-start text-sm font-semibold text-danger transition-colors hover:bg-red-50"
        >
          {t("nav.logout")}
        </button>
      </aside>
    </>
  );
}
