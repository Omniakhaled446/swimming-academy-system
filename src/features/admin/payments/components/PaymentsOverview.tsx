"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import DataTable, { type Column } from "@/components/shared/DataTable";
import Modal from "@/components/shared/Modal";
import StatCard from "@/components/shared/StatCard";
import { useToast } from "@/components/shared/Toast";
import { recordCoachPayment } from "@/features/academy/actions";
import { calcEarnings, getCoachMonthHours } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, durationHours, isValidISODate, isValidMonthKey, monthRange, timePart, round2 } from "@/lib/dates";
import { formatDate, formatMonth, formatNumber, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { TrainingSession } from "@/types";
import PaymentsTable, { type PayrollRow } from "./PaymentsTable";
import PortalPayrollPanel from "./PortalPayrollPanel";

type Dialog = { type: "details"; row: PayrollRow } | { type: "pay"; row: PayrollRow } | null;

function PayForm({
  row,
  month,
  currency,
  onDone,
}: {
  row: PayrollRow;
  month: string;
  currency: string;
  onDone: () => void;
}) {
  const { t, language } = useTranslation();
  const toast = useToast();
  const today = useToday();
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    if (!isValidISODate(date)) return setError(t("v.date"));
    if (date > today) return setError(t("v.dateFuture"));
    const result = recordCoachPayment(row.coachId, month, date);
    if (!result.ok) {
      toast.error(t(result.error));
      return;
    }
    toast.success(t("payments.recorded"));
    onDone();
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-surface p-4 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
        <p className="font-semibold">{row.coachName} · {formatMonth(month, language)}</p>
        <p className="mt-1">
          {formatNumber(row.hours, language)} {t("common.hoursShort")} × {formatNumber(row.rate, language)} {currency} ={" "}
          <strong>{formatNumber(row.total, language)} {currency}</strong>
        </p>
      </div>
      <Input
        type="date"
        label={t("payments.paymentDate")}
        max={today}
        value={date}
        onChange={(e) => {
          setDate(e.target.value);
          setError(undefined);
        }}
        error={error}
      />
      <p className="text-xs text-gray-500 dark:text-slate-400">{t("payments.snapshotNote")}</p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>{t("common.cancel")}</Button>
        <Button onClick={submit}>{t("payments.confirmRecord")}</Button>
      </div>
    </div>
  );
}

export default function PaymentsOverview() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const [monthInput, setMonthInput] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const month = monthInput && isValidMonthKey(monthInput) ? monthInput : today.slice(0, 7);
  const { start } = monthRange(month);
  const rate = data.settings.defaultHourlyRate;
  const currency = data.settings.currency;
  const money = (value: number) => `${formatNumber(value, language)} ${currency}`;

  const rows = useMemo<PayrollRow[]>(() => {
    const result: PayrollRow[] = [];
    for (const coach of data.coaches) {
      const paid = data.coachPayments.find(
        (p) => p.coachId === coach.id && p.periodStart === start && p.status === "paid"
      );
      if (paid) {
        result.push({
          coachId: coach.id,
          coachName: coach.fullName,
          hours: paid.eligibleHours,
          rate: paid.hourlyRate,
          total: paid.totalAmount,
          status: "paid",
          paidAt: paid.paidAt,
        });
        continue;
      }
      const { hours } = getCoachMonthHours(data, coach.id, month);
      if (!coach.isActive && hours === 0) continue;
      result.push({
        coachId: coach.id,
        coachName: coach.fullName,
        hours,
        rate,
        total: calcEarnings(hours, rate),
        status: "pending",
      });
    }
    return result;
  }, [data, month, start, rate]);

  const totalEarnings = round2(rows.reduce((sum, row) => sum + row.total, 0));
  const paidAmount = round2(rows.filter((row) => row.status === "paid").reduce((sum, row) => sum + row.total, 0));
  const pendingAmount = round2(rows.filter((row) => row.status === "pending").reduce((sum, row) => sum + row.total, 0));
  const totalHours = round2(rows.reduce((sum, row) => sum + row.hours, 0));

  const sessionColumns: Column<TrainingSession>[] = [
    { key: "date", header: t("common.date"), render: (_value, session) => formatDate(datePart(session.startsAt), language) },
    {
      key: "time",
      header: t("schedule.time"),
      render: (_value, session) => `${formatTime(timePart(session.startsAt), language)} – ${formatTime(timePart(session.endsAt), language)}`,
    },
    { key: "title", header: t("schedule.sessionTitle") },
    {
      key: "hours",
      header: t("payments.hours"),
      render: (_value, session) => durationHours(session.startsAt, session.endsAt),
    },
  ];

  return (
    <div className="space-y-8">
      <PortalPayrollPanel />

      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-56">
            <Input
              type="month"
              label={t("payments.month")}
              value={month}
              onChange={(e) => setMonthInput(e.target.value)}
            />
          </div>
          <p className="rounded-xl bg-surface px-4 py-3 text-sm text-primary dark:bg-[#0f172a] dark:text-slate-200 dark:ring-1 dark:ring-slate-800">
            {t("payments.currentRate", { rate: formatNumber(rate, language), currency })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard title={t("payments.totalEarnings")} value={money(totalEarnings)} icon="💰" />
          <StatCard title={t("payments.paidAmount")} value={money(paidAmount)} tone="success" icon="✅" />
          <StatCard title={t("payments.pendingAmount")} value={money(pendingAmount)} tone="warning" icon="⏳" />
          <StatCard title={t("payments.totalHours")} value={`${formatNumber(totalHours, language)} ${t("common.hoursShort")}`} icon="⏱️" />
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-primary dark:text-slate-100">
              {t("payments.monthly")} · {formatMonth(month, language)}
            </h2>
            <p className="text-sm text-gray-500 dark:text-slate-400">{t("payments.monthlyDescription")}</p>
          </div>
          <PaymentsTable
            rows={rows}
            currency={currency}
            onDetails={(row) => setDialog({ type: "details", row })}
            onPay={(row) => setDialog({ type: "pay", row })}
          />
        </div>
      </section>

      <Modal
        open={dialog?.type === "details"}
        title={dialog?.type === "details" ? `${dialog.row.coachName} · ${formatMonth(month, language)}` : ""}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "details" && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500 dark:text-slate-400">{t("payments.eligibleNote")}</p>
            <DataTable
              columns={sessionColumns}
              data={getCoachMonthHours(data, dialog.row.coachId, month).sessions}
              rowKey={(session) => session.id}
              emptyMessage={t("payments.noSessions")}
              minWidth={480}
            />
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setDialog(null)}>{t("common.close")}</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={dialog?.type === "pay"} title={t("payments.record")} onClose={() => setDialog(null)}>
        {dialog?.type === "pay" && (
          <PayForm row={dialog.row} month={month} currency={currency} onDone={() => setDialog(null)} />
        )}
      </Modal>
    </div>
  );
}
