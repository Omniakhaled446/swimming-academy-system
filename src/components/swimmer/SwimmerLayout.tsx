"use client";

import type { ReactNode } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { swimmerMenu } from "./swimmerMenu";
import { useSwimmerProfile } from "./SwimmerProfileContext";

interface SwimmerLayoutProps {
  children: ReactNode;
}

export default function SwimmerLayout({ children }: SwimmerLayoutProps) {
  const { profile } = useSwimmerProfile();

  return (
    <DashboardLayout
      userName={profile.name}
      role="Swimmer"
      menuItems={swimmerMenu}
      complaintsHref="/swimmer/complaints"
    >
      {children}
    </DashboardLayout>
  );
}