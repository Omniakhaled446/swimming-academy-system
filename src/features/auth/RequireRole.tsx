"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Loading from "@/components/shared/Loading";
import type { UserRole } from "@/types";
import { roleHome, useAuth } from "./session";

/**
 * Client-side guard. The proxy already redirects on the server; this covers
 * the case where the browser session is gone or belongs to another role.
 */
export default function RequireRole({
  role,
  children,
}: {
  role: UserRole;
  children: ReactNode;
}) {
  const auth = useAuth();
  const router = useRouter();

  const status = auth.status;
  const sessionRole = auth.status === "authenticated" ? auth.session.role : null;

  useEffect(() => {
    if (status === "anonymous") {
      router.replace("/login");
    } else if (sessionRole && sessionRole !== role) {
      router.replace(roleHome[sessionRole]);
    }
  }, [status, sessionRole, role, router]);

  if (sessionRole !== role) return <Loading fullPage />;
  return <>{children}</>;
}
