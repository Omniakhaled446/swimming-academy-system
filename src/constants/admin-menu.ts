import type { TranslationKey } from "@/lib/i18n";
import type { IconName } from "@/components/layout/Icons";
import type { UserRole } from "@/types";

export interface MenuItem {
  labelKey: TranslationKey;
  href: string;
  icon: IconName;
}

export const adminMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/", icon: "home" },
  { labelKey: "nav.swimmers", href: "/swimmers", icon: "swimmers" },
  { labelKey: "nav.coaches", href: "/coaches", icon: "coaches" },
  { labelKey: "nav.subscriptions", href: "/subscriptions", icon: "card" },
  { labelKey: "nav.schedule", href: "/schedule", icon: "calendar" },
  { labelKey: "nav.makeupRequests", href: "/makeup-requests", icon: "calendar" },
  { labelKey: "nav.attendance", href: "/attendance", icon: "check" },
  { labelKey: "nav.complaints", href: "/complaints", icon: "message" },
  { labelKey: "nav.payments", href: "/payments", icon: "card" },
  { labelKey: "nav.settings", href: "/settings", icon: "settings" },
];

export const coachMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/coach", icon: "home" },
];

export const swimmerMenu: MenuItem[] = [
  { labelKey: "nav.dashboard", href: "/swimmer", icon: "home" },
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
