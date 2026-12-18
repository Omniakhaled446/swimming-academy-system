import type { TranslationKey } from "@/lib/i18n";

export interface SwimmerMenuItem {
  labelKey: TranslationKey;
  label: string; // English default; the layout shows t(labelKey)
  href: string;
  icon: string;
}

export const swimmerMenu: SwimmerMenuItem[] = [
  { labelKey: "nav.dashboard", label: "Dashboard", href: "/swimmer/dashboard", icon: "🏠" },
  { labelKey: "nav.subscription", label: "Subscription", href: "/swimmer/subscription", icon: "📋" },
  { labelKey: "sp.menu.sessions", label: "My Sessions", href: "/swimmer/sessions", icon: "📅" },
  {
    labelKey: "nav.makeupRequest",
    label: "Makeup Request",
    href: "/swimmer/makeup-request",
    icon: "🔁",
  },
  { labelKey: "nav.progress", label: "My Progress", href: "/swimmer/progress", icon: "📈" },
  {
    labelKey: "nav.notifications",
    label: "Notifications",
    href: "/swimmer/notifications",
    icon: "🔔",
  },
  { labelKey: "nav.profile", label: "My Profile", href: "/swimmer/profile", icon: "👤" },
];
