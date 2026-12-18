"use client";

import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { useTranslation } from "@/lib/i18n";
import { formatDate } from "@/lib/format";
import type { Subscription, SubscriptionStatus } from "@/types";

export interface SubscriptionRow {
  subscription: Subscription;
  swimmerName: string;
  status: SubscriptionStatus;
  used: number;
  total: number;
  remaining: number;
  missed: number;
  daysLeft: number;
  canRenew: boolean;
}

interface Props {
  rows: SubscriptionRow[];
  onView: (subscription: Subscription) => void;
  onRenew: (subscription: Subscription) => void;
  onCancel: (subscription: Subscription) => void;
}

export default function SubscriptionsTable({ rows, onView, onRenew, onCancel }: Props) {
  const { t, language } = useTranslation();

  const columns: Column<SubscriptionRow>[] = [
    {
      key: "number",
      header: t("subs.number"),
      render: (_v, row) => (
        <span dir="ltr" className="font-semibold text-primary dark:text-slate-100">
          {row.subscription.subscriptionNumber}
        </span>
      ),
    },
    { key: "swimmerName", header: t("subs.swimmer") },
    {
      key: "period",
      header: t("subs.period"),
      render: (_v, row) => (
        <span>
          {formatDate(row.subscription.startDate, language)} → {formatDate(row.subscription.endDate, language)}
        </span>
      ),
    },
    {
      key: "daysLeft",
      header: t("subs.daysLeftShort"),
      render: (_v, row) => (row.status === "active" ? row.daysLeft : "—"),
    },
    {
      key: "used",
      header: t("subs.used"),
      render: (_v, row) => `${row.used}/${row.total}`,
    },
    { key: "remaining", header: t("subs.remaining") },
    { key: "missed", header: t("subs.missed") },
    {
      key: "status",
      header: t("common.status"),
      render: (_v, row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => onView(row.subscription)}>
            {t("common.view")}
          </Button>
          {row.canRenew && (
            <Button size="sm" variant="secondary" onClick={() => onRenew(row.subscription)}>
              {t("subs.renew")}
            </Button>
          )}
          {row.status === "active" && (
            <Button size="sm" variant="danger" onClick={() => onCancel(row.subscription)}>
              {t("subs.cancel")}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      data={rows}
      rowKey={(row) => row.subscription.id}
      emptyMessage={t("subs.empty")}
      minWidth={980}
    />
  );
}
