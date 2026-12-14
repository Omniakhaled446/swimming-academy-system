"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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
}

// line icon for each menu label; other labels keep the icon sent with the item
const icons: Record<string, IconName> = {
  Dashboard: "home",
  Subscription: "card",
  "My Sessions": "calendar",
  "Makeup Request": "repeat",
  "My Progress": "chart",
  Notifications: "bell",
  Profile: "user",
};

export default function Sidebar({ items, userName, role }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-20 shrink-0 flex-col overflow-y-auto border-e border-sky-100 bg-white/80 p-3 md:w-56 md:p-4">
      <div className="mb-8 flex flex-col items-center text-center">
        <Logo className="h-8 w-14" />
        <h2 className="mt-1 hidden text-base font-bold leading-tight text-primary md:block">
          Swimming<br />Academy
        </h2>
      </div>

      <nav className="flex-1 space-y-1.5">
        {items.map((item) => {
          const isActive = pathname === item.href;
          const icon = icons[item.label];

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors md:justify-start ${
                isActive ? "bg-secondary text-white shadow-md shadow-secondary/25" : "text-primary/70 hover:bg-surface hover:text-primary"
              }`}
            >
              {icon ? <Icon name={icon} /> : <span>{item.icon}</span>}
              <span className="hidden md:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 flex items-center justify-center gap-2 md:justify-start">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-bold text-primary">
          {userName.charAt(0).toUpperCase()}
        </div>
        <div className="hidden min-w-0 md:block">
          <p className="truncate text-sm font-bold text-primary">{userName}</p>
          <p className="text-xs text-gray-400">{role}</p>
        </div>
      </div>

      <button type="button" className="mt-3 flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-secondary hover:bg-surface md:justify-start">
        <Icon name="logout" />
        <span className="hidden md:inline">Logout</span>
      </button>
    </aside>
  );
}