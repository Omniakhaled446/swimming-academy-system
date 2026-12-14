"use client";

import { usePathname } from "next/navigation";
import { Icon } from "./Icons";

interface NavbarProps {
  userName: string;
  role: string;
}

export default function Navbar({ userName, role }: NavbarProps) {
  const pathname = usePathname();

  // swimmer pages show their own title, so only these pages get one here
  const pageTitles: Record<string, string> = {
    "/": "Dashboard",
    "/swimmers": "Swimmers",
    "/coaches": "Coaches",
    "/subscriptions": "Subscriptions",
    "/schedule": "Training Schedule",
    "/complaints": "Complaints",
    "/payments": "Payments",
    "/settings": "Settings",
  };

  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-4 md:px-8">
      <h1 className="text-xl font-bold text-primary">{pageTitles[pathname]}</h1>

      <div className="flex items-center gap-3">
        <button type="button" className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-primary shadow-sm hover:bg-surface">
          AR / EN
        </button>

        <button type="button" aria-label="Notifications" className="relative rounded-full bg-white p-2 text-primary shadow-sm hover:bg-surface">
          <Icon name="bell" />
          <span className="absolute end-1.5 top-1.5 h-2 w-2 rounded-full bg-danger" />
        </button>

        <div title={`${userName} | ${role}`} className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary font-bold text-white">
          {userName.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}