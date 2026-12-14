import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Waves } from "./Icons";

interface DashboardLayoutProps {
  children: ReactNode;
  menuItems: {
    label: string;
    href: string;
    icon: string;
  }[];
  userName: string;
  role: string;
}

export default function DashboardLayout({ children, menuItems, userName, role }: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background to-white">
      <Sidebar items={menuItems} userName={userName} role={role} />

      <main className="flex min-w-0 flex-1 flex-col">
        <Navbar userName={userName} role={role} />
        <div className="flex-1 p-4 md:px-8">{children}</div>
        <Waves className="h-16" />
      </main>
    </div>
  );
}