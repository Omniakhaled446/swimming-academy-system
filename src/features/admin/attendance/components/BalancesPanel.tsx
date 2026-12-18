"use client";

import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { daysLeft, getEffectiveStatus, getSubscriptionUsage } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { formatDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Subscription } from "@/types";

export default function BalancesPanel() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const rows = data.subscriptions
    .filter((s) => getEffectiveStatus(data, s, today) === "active")
    .sort((a, b) => a.endDate.localeCompare(b.endDate));

  const columns: Column<Subscription>[] = [
    {
      key: "swimmer",
      header: t("subs.swimmer"),
      render: (_v, s) => (
        <div>
          <p className="font-semibold text-primary dark:text-slate-100">
            {data.swimmers.find((x) => x.id === s.swimmerId)?.fullName}
          </p>
          <p dir="ltr" className="text-start text-xs text-gray-400 dark:text-slate-400">
            {s.subscriptionNumber}
          </p>
        </div>
      ),
    },
    { key: "used", header: t("subs.used"), render: (_v, s) => `${getSubscriptionUsage(data, s).used}/${s.totalSessions}` },
    { key: "remaining", header: t("subs.remaining"), render: (_v, s) => getSubscriptionUsage(data, s).remaining },
    { key: "booked", header: t("subs.booked"), render: (_v, s) => getSubscriptionUsage(data, s).booked },
    { key: "missed", header: t("subs.missed"), render: (_v, s) => getSubscriptionUsage(data, s).missed },
    {
      key: "bookable",
      header: t("attendance.unbooked"),
      render: (_v, s) => getSubscriptionUsage(data, s).bookable,
    },
    {
      key: "endDate",
      header: t("subs.expiryDate"),
      render: (_v, s) => `${formatDate(s.endDate, language)} (${t("subs.daysLeft", { count: daysLeft(s, today) })})`,
    },
    { key: "status", header: t("common.status"), render: () => <StatusBadge status="active" /> },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500 dark:text-slate-400">{t("attendance.balancesIntro")}</p>
      <DataTable
        columns={columns}
        data={rows}
        rowKey={(s) => s.id}
        emptyMessage={t("subs.empty")}
        minWidth={860}
      />
    </div>
  );
}
