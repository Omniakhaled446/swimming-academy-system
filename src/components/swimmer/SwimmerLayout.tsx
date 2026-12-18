"use client";

import { useMemo, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { logout } from "@/features/auth/session";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { swimmerMenu } from "./swimmerMenu";
import { useSwimmerProfile } from "./SwimmerProfileContext";

interface SwimmerLayoutProps {
  children: ReactNode;
}

const swimmerMenuLabels: Record<string, { key: TranslationKey; fallback: string; ar: string }> = {
  "/swimmer/dashboard": {
    key: "menu.dashboard" as TranslationKey,
    fallback: "Dashboard",
    ar: "لوحة التحكم",
  },
  "/swimmer/subscription": {
    key: "menu.subscription" as TranslationKey,
    fallback: "Subscription",
    ar: "الاشتراك",
  },
  "/swimmer/sessions": {
    key: "menu.sessions" as TranslationKey,
    fallback: "My Sessions",
    ar: "حصصي",
  },
  "/swimmer/makeup-request": {
    key: "menu.makeupRequest" as TranslationKey,
    fallback: "Makeup Request",
    ar: "طلب تعويض",
  },
  "/swimmer/progress": {
    key: "menu.progress" as TranslationKey,
    fallback: "My Progress",
    ar: "تقدمي",
  },
  "/swimmer/notifications": {
    key: "menu.notifications" as TranslationKey,
    fallback: "Notifications",
    ar: "الإشعارات",
  },
  "/swimmer/profile": {
    key: "menu.profile" as TranslationKey,
    fallback: "My Profile",
    ar: "ملفي الشخصي",
  },
};

export default function SwimmerLayout({ children }: SwimmerLayoutProps) {
  const { profile } = useSwimmerProfile();
  const { language, t } = useTranslation();
  const router = useRouter();

  const localizedMenu = useMemo(
    () =>
      swimmerMenu.map((item) => {
        const mapped = swimmerMenuLabels[item.href];
        if (!mapped) return item;
        const translated = t(mapped.key);
        const label =
          translated !== mapped.key
            ? translated
            : language === "ar"
              ? mapped.ar
              : mapped.fallback;
        return { ...item, label };
      }),
    [language, t]
  );

  const roleLabel = useMemo(() => {
    const translated = t("role.swimmer" as TranslationKey);
    if (translated !== "role.swimmer") return translated;
    return language === "ar" ? "سباح" : "Swimmer";
  }, [language, t]);

  return (
    <DashboardLayout
      userName={profile.name}
      role={roleLabel}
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
