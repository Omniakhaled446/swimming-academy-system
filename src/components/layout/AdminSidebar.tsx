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
import { Icon, Logo } from "./Icons";

interface SidebarProps {
  items: MenuItem[];
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  roleLabel: string;
}

export default function Sidebar({ items, isOpen, onClose, userName, roleLabel }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useTranslation();
  const { settings } = useAcademy();

  // Close the mobile menu when the route changes.
  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  const handleLogout = async () => {
    await logout();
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
          className="fixed inset-0 z-40 bg-black/40 dark:bg-black/60 md:hidden"
        />
      )}

      <aside
        id="dashboard-sidebar"
        className={twMerge(
          clsx(
            "fixed inset-y-0 start-0 z-50 flex h-screen w-64",
            "shrink-0 flex-col overflow-y-auto border-e border-sky-100 bg-white p-5",
            "dark:border-slate-800 dark:bg-slate-900",
            "transition-transform duration-300 ease-in-out",
            "md:sticky md:top-0 md:z-auto",
            "md:rtl:translate-x-0 md:ltr:translate-x-0",
            isOpen ? "translate-x-0" : "rtl:translate-x-full ltr:-translate-x-full"
          )
        )}
      >
        <div className="relative mb-8 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label={t("nav.closeMenu")}
            className="absolute end-0 top-0 rounded-full p-2 text-gray-500 hover:bg-surface dark:text-slate-400 dark:hover:bg-slate-800 md:hidden"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
          <Logo className="h-9 w-14" />
          <h2 className="mt-1 max-w-full truncate text-lg font-bold leading-tight text-primary dark:text-slate-100">
            {settings.academyName}
          </h2>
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
                    "flex items-center gap-3 rounded-2xl px-4 py-3",
                    "text-sm font-medium transition-colors",
                    isActive
                      ? "bg-secondary text-white shadow-lg shadow-secondary/30 dark:bg-accent dark:text-slate-950 dark:shadow-accent/15"
                      : "text-gray-500 hover:bg-surface hover:text-primary dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  )
                )}
              >
                <Icon name={item.icon} />
                <span>{t(item.labelKey)}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 space-y-2 border-t border-sky-100 pt-4 dark:border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface font-bold text-primary dark:bg-slate-800 dark:text-slate-100">
              {userName.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold text-primary dark:text-slate-100">
                {userName}
              </span>
              <span className="block truncate text-xs text-gray-400 dark:text-slate-400">
                {roleLabel}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-start text-sm font-semibold text-secondary transition-colors hover:bg-surface dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-rose-300"
          >
            <Icon name="logout" />
            {t("nav.logout")}
          </button>
        </div>
      </aside>
    </>
  );
}
