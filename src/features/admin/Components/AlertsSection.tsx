"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import { useTranslation } from "@/lib/i18n";

export interface DashboardAlert {
  id: string;
  title: string;
  count: number;
  type: "warning" | "danger" | "info";
  href: string;
}

const alertStyles = {
  warning: "bg-orange-50 text-orange-700 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30",
  danger: "bg-red-50 text-red-700 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-1 dark:ring-rose-500/30",
  info: "bg-blue-50 text-blue-700 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-1 dark:ring-sky-500/30",
};

export default function AlertsSection({ alerts }: { alerts: DashboardAlert[] }) {
  const { t } = useTranslation();
  const active = alerts.filter((alert) => alert.count > 0);

  return (
    <Card title={t("dashboard.needsAttention")} description={t("dashboard.needsAttentionDescription")}>
      <div className="space-y-3">
        {active.map((alert) => (
          <Link
            key={alert.id}
            href={alert.href}
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-surface dark:border-slate-800 dark:bg-[#070d19]/50 dark:hover:bg-slate-800/80"
          >
            <p className="text-sm font-medium text-gray-700 dark:text-slate-200">{alert.title}</p>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${alertStyles[alert.type]}`}>
              {alert.count}
            </span>
          </Link>
        ))}

        {active.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400 dark:text-slate-500">{t("dashboard.noAlerts")}</p>
        )}
      </div>
    </Card>
  );
}
