"use client";

import { useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { logout, useAuth } from "@/features/auth/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useTranslation } from "@/lib/i18n";
import SwimmerNotificationPanel from "./SwimmerNotificationPanel";
import { swimmerMenu } from "./swimmerMenu";
import { useSwimmerProfile } from "./SwimmerProfileContext";

interface SwimmerLayoutProps {
  children: ReactNode;
}

export default function SwimmerLayout({ children }: SwimmerLayoutProps) {
  const { profile } = useSwimmerProfile();
  const { t } = useTranslation();
  const router = useRouter();
  const auth = useAuth();
  const email = auth.status === "authenticated" ? auth.session.email : undefined;

  const localizedMenu = useMemo(
    () => swimmerMenu.map((item) => ({ ...item, label: t(item.labelKey) })),
    [t]
  );

  return (
    <DashboardLayout
      userName={profile.name}
      role={t("role.swimmer")}
      userRole="swimmer"
      email={email}
      profileHref="/swimmer/profile"
      notificationSlot={<SwimmerNotificationPanel />}
      menuItems={localizedMenu}
      complaintsHref="/swimmer/complaints"
      onLogout={async () => {
        await logout();
        router.replace("/login");
      }}
    >
      {children}
    </DashboardLayout>
  );
}
