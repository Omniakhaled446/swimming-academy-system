"use client";

import type { ReactNode } from "react";
import PageHeader from "@/components/shared/pageHeader";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import type { UserRole } from "@/types";
import DashboardLayout from "./AdminDashboardLayout";

interface PageShellProps {
  role?: UserRole;
  titleKey: TranslationKey;
  descriptionKey?: TranslationKey;
  action?: ReactNode;
  children: ReactNode;
}

/**
 * Standard page frame: auth guard + sidebar + navbar + translated header.
 * Pages stay server components and only pass translation keys.
 */
export default function PageShell({
  role = "admin",
  titleKey,
  descriptionKey,
  action,
  children,
}: PageShellProps) {
  const { t } = useTranslation();

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <PageHeader
          title={t(titleKey)}
          description={descriptionKey ? t(descriptionKey) : undefined}
          action={action}
          className="mb-0"
        />
        {children}
      </div>
    </DashboardLayout>
  );
}
