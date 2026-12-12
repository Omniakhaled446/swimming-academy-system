"use client";

import { useCallback, useState, type ReactNode } from "react";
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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const openSidebar = useCallback(() => {
    setIsSidebarOpen(true);
  }, []);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        items={menuItems}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
      />

      <main className="min-w-0 flex-1">
        <Navbar
          userName={userName}
          role={role}
          onMenuClick={openSidebar}
        />

        <div className="p-4 sm:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}