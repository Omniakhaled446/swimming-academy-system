"use client";

import { Fragment, ReactNode, Suspense, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { logoutCoach, useCurrentCoach } from "@/lib/coach/session";

const coachMenu = [
  { label: "Dashboard", href: "/coach", icon: "🏠" },
  { label: "My Sessions", href: "/coach/schedule", icon: "📅" },
  { label: "Swimmers", href: "/coach/swimmers", icon: "🏊" },
  { label: "Payments", href: "/coach/payments", icon: "💳" },
  { label: "My Profile", href: "/coach/profile", icon: "👤" },
];

export default function CoachDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const coach = useCurrentCoach();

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
      menuItems={coachMenu}
      userName={coach?.fullName ?? "Coach"}
      role="Coach"
      complaintsHref="/coach/complaints"
      onLogout={() => {
        logoutCoach();
        router.replace("/coach/login");
      }}
    >
      <div className="mx-auto w-full max-w-6xl">
        {!coach && <p className="text-gray-500">Loading...</p>}

        {/* The page is always rendered (Next.js needs it), but stays
            hidden until we know which coach is logged in. */}
        <div className={coach ? undefined : "hidden"}>
          <Suspense fallback={<p className="text-gray-500">Loading...</p>}>
            {/* The key resets page state when another coach logs in */}
            <Fragment key={coach?.key ?? ""}>{children}</Fragment>
          </Suspense>
        </div>
      </div>
    </DashboardLayout>
  );
}
