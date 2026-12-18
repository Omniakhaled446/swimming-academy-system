"use client";

import { useCallback, useState, type ReactNode } from "react";
import { menuByRole } from "@/constants/admin-menu";
import { useAcademy } from "@/features/academy/store";
import RequireRole from "@/features/auth/RequireRole";
import { useAuth } from "@/features/auth/session";
import { useTranslation } from "@/lib/i18n";
import type { UserRole } from "@/types";
import { Waves } from "./Icons";
import Navbar from "./AdminNavbar";
import Sidebar from "./AdminSidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  /** Role allowed to see this layout. Anyone else is redirected. */
  role?: UserRole;
}

export default function DashboardLayout({
  children,
  role = "admin",
}: DashboardLayoutProps) {
  return (
    <RequireRole role={role}>
      <Shell role={role}>{children}</Shell>
    </RequireRole>
  );
}

function Shell({ children, role }: { children: ReactNode; role: UserRole }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const auth = useAuth();
  const { t } = useTranslation();
  const { adminProfile } = useAcademy();

  const closeSidebar = useCallback(() => setIsSidebarOpen(false), []);
  const openSidebar = useCallback(() => setIsSidebarOpen(true), []);

  const session = auth.status === "authenticated" ? auth.session : null;
  const userName =
    role === "admin" ? adminProfile.fullName : (session?.name ?? "");
  const email = role === "admin" ? adminProfile.email : session?.email;

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-white to-background dark:from-slate-950 dark:to-background">
      <Sidebar
        items={menuByRole[role]}
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        userName={userName}
        roleLabel={t(`role.${role}`)}
      />

      <main className="relative min-w-0 flex-1">
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-0 opacity-100 transition-opacity dark:opacity-35 md:ltr:left-64 md:rtl:right-64">
          <Waves />
        </div>
        <Navbar
          userName={userName}
          email={email}
          role={role}
          onMenuClick={openSidebar}
        />

        <div className="relative z-10 p-4 sm:p-6">{children}</div>
      </main>
    </div>
  );
}
