"use client";

import DataTable, { type Column } from "@/components/shared/DataTable";
import StatusBadge from "@/components/ui/statusBadge";
import { levelKey } from "@/features/academy/constants";
import { formatDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { SubscriptionStatus, Swimmer } from "@/types";

export interface RecentSwimmerRow {
  swimmer: Swimmer;
  status?: SubscriptionStatus;
}

export default function RecentSwimmersTable({ rows }: { rows: RecentSwimmerRow[] }) {
  const { t, language } = useTranslation();

  const columns: Column<RecentSwimmerRow>[] = [
    { key: "name", header: t("swimmers.fullName"), render: (_v, r) => r.swimmer.fullName },
    {
      key: "level",
      header: t("swimmers.level"),
      render: (_v, r) => {
        const key = levelKey(r.swimmer.level);
        return key ? t(key) : (r.swimmer.level ?? "—");
      },
    },
    {
      key: "status",
      header: t("dashboard.subscriptionStatus"),
      render: (_v, r) =>
        r.status ? (
          <StatusBadge status={r.status} />
        ) : (
          <span className="text-gray-400 dark:text-slate-500">{t("swimmers.noSubscription")}</span>
        ),
    },
    { key: "joined", header: t("swimmers.joined"), render: (_v, r) => formatDate(r.swimmer.createdAt, language) },
  ];

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-primary dark:text-slate-100">{t("dashboard.recentSwimmers")}</h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{t("dashboard.recentSwimmersDescription")}</p>
      </div>

      <DataTable
        columns={columns}
        data={rows}
        rowKey={(r) => r.swimmer.id}
        emptyMessage={t("swimmers.empty")}
        minWidth={560}
      />
    </section>
  );
}
