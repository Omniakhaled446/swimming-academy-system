"use client";

import { Fragment, ReactNode, Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { logout } from "@/features/auth/session";
import { logoutCoach, useCurrentCoach } from "@/lib/coach/session";
import { useCoachT } from "@/lib/coach/i18n";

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
  const pathname = usePathname();
  const router = useRouter();
  const coach = useCurrentCoach();
  const { t } = useCoachT();

  const isLoginPage = pathname === "/coach/login";
  const mustLogin = !isLoginPage && coach === null;

  useEffect(() => {
    if (mustLogin) router.replace("/coach/login");
  }, [mustLogin, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <DashboardLayout
      menuItems={coachMenu.map((item) => ({ label: t(item.key), href: item.href, icon: item.icon }))}
      userName={coach?.fullName ?? t("role.coach")}
      role={t("role.coach")}
      complaintsHref="/coach/complaints"
      onLogout={async () => {
        logoutCoach();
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
