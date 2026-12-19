"use client";

import { useCallback, useState, type ReactNode } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { Waves } from "./Icons";
import type { UserRole } from "@/types";

interface DashboardLayoutProps {
  children: ReactNode;
  menuItems: {
    label: string;
    href: string;
    icon: string;
  }[];
  userName: string;
  role: string;
  userRole: UserRole;
  email?: string;
  complaintsHref?: string;
  profileHref?: string;
  notificationsHref?: string;
  notificationSlot?: ReactNode;
  onLogout?: () => void;
}

export default function DashboardLayout({
  children,
  menuItems,
  userName,
  role,
  userRole,
  email,
  complaintsHref,
  profileHref,
  notificationsHref,
  notificationSlot,
  onLogout,
}: DashboardLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  const openSidebar = useCallback(() => {
    setIsSidebarOpen(true);
  }, []);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-background to-white dark:from-background dark:to-slate-950">
      <Sidebar
        items={menuItems}
        userName={userName}
        role={role}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        onLogout={onLogout}
      />

      <main className="flex min-w-0 flex-1 flex-col">
        <Navbar
          userName={userName}
          role={role}
          userRole={userRole}
          email={email}
          complaintsHref={complaintsHref}
          profileHref={profileHref}
          notificationsHref={notificationsHref}
          notificationSlot={notificationSlot}
          onMenuClick={openSidebar}
        />
        <div className="flex-1 p-4 md:px-8">{children}</div>
        <Waves className="h-16 opacity-100 transition-opacity dark:opacity-35" />
      </main>
    </div>
  );
}
