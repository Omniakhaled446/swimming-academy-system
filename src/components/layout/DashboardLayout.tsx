import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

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

export default function DashboardLayout({
  children,
  menuItems,
  userName,
  role,
}: DashboardLayoutProps) {
  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar items={menuItems} />

      <main className="min-w-0 flex-1">
        <Navbar userName={userName} role={role} />

        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}