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
  warning: "bg-orange-50 text-orange-700",
  danger: "bg-red-50 text-red-700",
  info: "bg-blue-50 text-blue-700",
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
            className="flex items-center justify-between gap-3 rounded-xl border border-gray-100 p-3 transition-colors hover:bg-surface"
          >
            <p className="text-sm font-medium text-gray-700">{alert.title}</p>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${alertStyles[alert.type]}`}>
              {alert.count}
            </span>
          </Link>
        ))}

        {active.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-400">{t("dashboard.noAlerts")}</p>
        )}
      </div>
    </Card>
  );
}
