"use client";

import { Fragment, ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import CoachSidebar from "./CoachSidebar";
import CoachNavbar from "./CoachNavbar";
import { useCurrentCoach } from "@/lib/coach/session";

export default function CoachDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const coach = useCurrentCoach();

  const isLoginPage = pathname === "/coach/login";

  let redirectTo: string | null = null;
  if (!isLoginPage && coach === null) {
    redirectTo = "/coach/login";
  }

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!coach || redirectTo) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div dir="ltr" className="flex min-h-screen bg-background">
      <CoachSidebar />

      <main className="min-w-0 flex-1">
        <CoachNavbar />
        {/* The key resets page state when another coach logs in */}
        <div className="p-6">
          <Fragment key={coach.key}>{children}</Fragment>
        </div>
      </main>
    </div>
  );
}
