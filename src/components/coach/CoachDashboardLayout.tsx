
"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import CoachSidebar from "./CoachSidebar";
import CoachNavbar from "./CoachNavbar";

export default function CoachDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  const isLoginPage = pathname === "/coach/login";

  useEffect(() => {
    if (isLoginPage) {
      setChecked(true);
      return;
    }

    const loggedIn =
      localStorage.getItem("coachLoggedIn") === "true";

    if (!loggedIn) {
      router.replace("/coach/login");
      return;
    }

    setChecked(true);
  }, [pathname, isLoginPage, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!checked) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <CoachSidebar />

      <main className="min-w-0 flex-1">
        <CoachNavbar />
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
