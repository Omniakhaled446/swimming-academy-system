export interface SwimmerMenuItem {
  labelKey: string;
  label: string;
  href: string;
  icon: string;
}

export const swimmerMenu: SwimmerMenuItem[] = [
  { labelKey: "menu.dashboard", label: "Dashboard", href: "/swimmer/dashboard", icon: "🏠" },
  { labelKey: "menu.subscription", label: "Subscription", href: "/swimmer/subscription", icon: "📋" },
  { labelKey: "menu.sessions", label: "My Sessions", href: "/swimmer/sessions", icon: "📅" },
  {
    labelKey: "menu.makeupRequest",
    label: "Makeup Request",
    href: "/swimmer/makeup-request",
    icon: "🔁",
  },
  { labelKey: "menu.progress", label: "My Progress", href: "/swimmer/progress", icon: "📈" },
  {
    labelKey: "menu.notifications",
    label: "Notifications",
    href: "/swimmer/notifications",
    icon: "🔔",
  },
  { labelKey: "menu.profile", label: "My Profile", href: "/swimmer/profile", icon: "👤" },
];
