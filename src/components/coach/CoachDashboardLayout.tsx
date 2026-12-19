"use client";

import { Fragment, ReactNode, Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import CoachNotificationPanel from "./CoachNotificationPanel";
import { logout } from "@/features/auth/session";
import { useCurrentCoach } from "@/lib/coach/session";
import { useCoachT } from "@/lib/coach/i18n";
import { useCoachSync } from "@/lib/coach/sync";

const coachMenu = [
  { key: "menu.dashboard", href: "/coach", icon: "🏠" },
  { key: "menu.sessions", href: "/coach/schedule", icon: "📅" },
  { key: "menu.swimmers", href: "/coach/swimmers", icon: "🏊" },
  { key: "menu.payments", href: "/coach/payments", icon: "💳" },
  { key: "menu.profile", href: "/coach/profile", icon: "👤" },
] as const;

export default function CoachDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const coach = useCurrentCoach();
  const { t } = useCoachT();

  // saves the coach's answers and excuses for the Admin, and brings the Admin's decisions back
  useCoachSync(coach?.key);

  // Not signed in as a coach: go to the shared sign-in. (The proxy already does this on the server.)
  useEffect(() => {
    if (coach === null) router.replace("/login");
  }, [coach, router]);

  return (
    <DashboardLayout
      menuItems={coachMenu.map((item) => ({ label: t(item.key), href: item.href, icon: item.icon }))}
      userName={coach?.fullName ?? t("role.coach")}
      role={t("role.coach")}
      userRole="coach"
      email={coach?.email}
      profileHref="/coach/profile"
      notificationSlot={<CoachNotificationPanel />}
      complaintsHref="/coach/complaints"
      onLogout={async () => {
        await logout();
        router.replace("/login");
      }}
    >
      <div className="mx-auto w-full max-w-6xl">
        {!coach && <p className="text-gray-500 dark:text-slate-400">{t("loading")}</p>}

        {/* The page is always rendered (Next.js needs it), but stays
            hidden until we know which coach is logged in. */}
        <div className={coach ? undefined : "hidden"}>
          <Suspense fallback={<p className="text-gray-500 dark:text-slate-400">{t("loading")}</p>}>
            {/* The key resets page state when another coach logs in */}
            <Fragment key={coach?.key ?? ""}>{children}</Fragment>
          </Suspense>
        </div>
      </div>
    </DashboardLayout>
  );
}
