"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useTranslation } from "@/lib/i18n";
import { Icon, IconName, Logo } from "./Icons";

interface SidebarItem {
  label: string;
  href: string;
  icon: string;
}

interface SidebarProps {
  items: SidebarItem[];
  userName: string;
  role: string;
  isOpen: boolean;
  onClose: () => void;
  onLogout?: () => void;
}

// line icon for each menu link. Matched by href so the icon stays the same
// when the label is translated; other links keep the icon sent with the item
const iconsByHref: Record<string, IconName> = {
  "/coach": "home",
  "/coach/schedule": "calendar",
  "/coach/swimmers": "user",
  "/coach/payments": "card",
  "/coach/profile": "user",
  "/swimmer/dashboard": "home",
  "/swimmer/subscription": "card",
  "/swimmer/sessions": "calendar",
  "/swimmer/makeup-request": "repeat",
  "/swimmer/progress": "chart",
  "/swimmer/notifications": "bell",
  "/swimmer/profile": "user",
};

// fallback by (English) label
const icons: Record<string, IconName> = {
  Dashboard: "home",
  Subscription: "card",
  "My Sessions": "calendar",
  "Makeup Request": "repeat",
  "My Progress": "chart",
  Notifications: "bell",
  Profile: "user",
  "My Profile": "user",
  Swimmers: "user",
  Coaches: "user",
  Subscriptions: "card",
  "Training Schedule": "calendar",
  Payments: "card",
  Settings: "repeat",
};

export default function Sidebar({ items, userName, role, isOpen, onClose, onLogout }: SidebarProps) {
  const pathname = usePathname();
  const { t } = useTranslation();

  // the most specific matching link is active (so "/coach" is not lit on "/coach/payments")
  const activeHref = items
    .map((item) => item.href)
    .filter((href) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];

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
          aria-label={t("nav.closeMenu")}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 dark:bg-black/60 md:hidden"
        />
      )}

      {/* A drawer on small screens, always visible from md up */}
      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 start-0 z-50 flex h-dvh w-56 shrink-0 flex-col overflow-y-auto border-e border-sky-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 md:visible md:sticky md:top-0 md:z-auto md:bg-white/80 md:dark:bg-slate-900 md:ltr:translate-x-0 md:rtl:translate-x-0 ${
          isOpen ? "translate-x-0" : "invisible ltr:-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo className="h-8 w-14" />
          <h2 className="mt-1 text-base font-bold leading-tight text-primary dark:text-slate-100">
            Swimming<br />Academy
          </h2>
        </div>

        <nav className="flex-1 space-y-1.5">
          {items.map((item) => {
            const isActive = item.href === activeHref;
            const icon = iconsByHref[item.href] ?? icons[item.label];

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                  isActive ? "bg-secondary text-white shadow-md shadow-secondary/25 dark:bg-accent dark:text-slate-950 dark:shadow-accent/15" : "text-primary/70 hover:bg-surface hover:text-primary dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                }`}
              >
                {icon ? <Icon name={icon} /> : <span aria-hidden="true">{item.icon}</span>}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-bold text-primary dark:bg-slate-800 dark:text-slate-100">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-primary dark:text-slate-100">{userName}</p>
            <p className="text-xs text-gray-400 dark:text-slate-400">{role}</p>
          </div>
        </div>

        <button type="button" onClick={onLogout} className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-secondary hover:bg-surface dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-rose-300">
          <Icon name="logout" />
          <span>{t("nav.logout")}</span>
        </button>
      </aside>
    </>
  );
}