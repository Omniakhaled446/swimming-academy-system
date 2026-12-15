"use client";

import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { formatDate, formatNumber } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { PaymentStatus } from "@/types";

export interface PayrollRow {
  coachId: string;
  coachName: string;
  hours: number;
  rate: number;
  total: number;
  status: Extract<PaymentStatus, "paid" | "pending">;
  paidAt?: string;
}

interface Props {
  rows: PayrollRow[];
  currency: string;
  onDetails: (row: PayrollRow) => void;
  onPay: (row: PayrollRow) => void;
}

export default function PaymentsTable({ rows, currency, onDetails, onPay }: Props) {
  const { t, language } = useTranslation();
  const money = (value: number) => `${formatNumber(value, language)} ${currency}`;

  const columns: Column<PayrollRow>[] = [
    { key: "coachName", header: t("payments.coach"), render: (_v, r) => <span className="font-semibold text-primary">{r.coachName}</span> },
    { key: "hours", header: t("payments.hours"), render: (_v, r) => `${formatNumber(r.hours, language)} ${t("common.hoursShort")}` },
    { key: "rate", header: t("payments.rate"), render: (_v, r) => money(r.rate) },
    { key: "total", header: t("payments.total"), render: (_v, r) => <span className="font-semibold text-primary">{money(r.total)}</span> },
    { key: "status", header: t("common.status"), render: (_v, r) => <StatusBadge status={r.status} /> },
    {
      key: "paidAt",
      header: t("payments.paidOn"),
      render: (_v, r) => (r.paidAt ? formatDate(r.paidAt, language) : "—"),
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, r) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => onDetails(r)}>
            {t("payments.details")}
          </Button>
          {r.status === "pending" && (
            <Button size="sm" disabled={r.hours <= 0} onClick={() => onPay(r)}>
              {t("payments.record")}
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
      rowKey={(r) => r.coachId}
      emptyMessage={t("payments.empty")}
      minWidth={900}
    />
  );
}
