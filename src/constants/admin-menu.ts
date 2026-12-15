import type { TranslationKey } from "@/lib/i18n";
import type { UserRole } from "@/types";

export interface MenuItem {
  labelKey: TranslationKey;
  href: string;
  icon: string;
}

export const adminMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/", icon: "🏠" },
  { labelKey: "nav.swimmers", href: "/swimmers", icon: "🏊" },
  { labelKey: "nav.coaches", href: "/coaches", icon: "👨‍🏫" },
  { labelKey: "nav.subscriptions", href: "/subscriptions", icon: "📋" },
  { labelKey: "nav.schedule", href: "/schedule", icon: "📅" },
  { labelKey: "nav.attendance", href: "/attendance", icon: "✅" },
  { labelKey: "nav.complaints", href: "/complaints", icon: "💬" },
  { labelKey: "nav.payments", href: "/payments", icon: "💳" },
  { labelKey: "nav.settings", href: "/settings", icon: "⚙️" },
];

export const coachMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/coach", icon: "🏠" },
];

export const swimmerMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/swimmer", icon: "🏠" },
];

export const menuByRole: Record<UserRole, MenuItem[]> = {
  admin: adminMenu,
  coach: coachMenu,
  swimmer: swimmerMenu,
};

/** Pages that are not in the sidebar but still need a title in the header. */
export const extraTitles: { href: string; labelKey: TranslationKey }[] = [
  { href: "/profile", labelKey: "nav.profile" },
];
