"use client";

import { Fragment, ReactNode, Suspense, useEffect, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);

  const isLoginPage = pathname === "/coach/login";
  const mustLogin = !isLoginPage && coach === null;

  useEffect(() => {
    if (mustLogin) router.replace("/coach/login");
  }, [mustLogin, router]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-background">
      <CoachSidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="min-w-0 flex-1">
        <CoachNavbar onMenuClick={() => setMenuOpen(true)} />

        <div className="mx-auto max-w-6xl p-4 sm:p-6">
          {!coach && <p>Loading...</p>}

          {/* The page is always rendered (Next.js needs it), but stays
              hidden until we know which coach is logged in. */}
          <div className={coach ? undefined : "hidden"}>
            <Suspense fallback={<p>Loading...</p>}>
              {/* The key resets page state when another coach logs in */}
              <Fragment key={coach?.key ?? ""}>{children}</Fragment>
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
