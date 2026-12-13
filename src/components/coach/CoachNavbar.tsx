
"use client";

import { usePathname } from "next/navigation";
import { useCurrentCoach } from "@/lib/coach/session";

const titles: Record<string, string> = {
  "/coach": "Coach Dashboard",
  "/coach/schedule": "My Table",
  "/coach/swimmers": "Swimmers & Attendance",
  "/coach/payments": "Payments",
  "/coach/complaints": "Complaints",
  "/coach/profile": "My Profile",
};

export default function CoachNavbar() {
  const pathname = usePathname();
  const coach = useCurrentCoach();

  return (
    <header className="flex h-20 items-center justify-between border-b border-gray-100 bg-white px-6">
      <div>
        <h1 className="text-xl font-bold text-primary">
          {titles[pathname] || "Coach Portal"}
        </h1>
        <p className="mt-1 text-xs text-gray-400">
          Welcome back, {coach?.fullName ?? "Coach"}!
        </p>
      </div>

      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-surface font-bold text-primary">
        {coach?.fullName.charAt(0).toUpperCase() ?? "C"}
      </div>
    </header>
  );
}
