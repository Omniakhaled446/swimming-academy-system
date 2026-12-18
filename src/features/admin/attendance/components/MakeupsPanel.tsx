"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { useToast } from "@/components/shared/Toast";
import { bookMakeup } from "@/features/academy/actions";
import {
  getMissedSessions,
  makeupSessionOptions,
  type MissedSession,
} from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

function MakeupForm({ missed, onDone }: { missed: MissedSession; onDone: () => void }) {
  const { t, language } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();
  const [sessionId, setSessionId] = useState("");

  const options = makeupSessionOptions(data, missed.enrollment.id, today);
  const swimmer = data.swimmers.find((s) => s.id === missed.enrollment.swimmerId);

  const submit = () => {
    const result = bookMakeup(missed.enrollment.id, sessionId);
    if (result.ok) {
      toast.success(t("attendance.makeupBooked"));
      onDone();
    } else toast.error(t(result.error));
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-gray-600 dark:text-slate-300">
        {t("attendance.makeupFor", {
          name: swimmer?.fullName ?? "",
          date: formatDate(missed.missedDate, language),
        })}
      </p>
      <p className="rounded-xl bg-surface p-3 text-sm text-primary dark:bg-slate-900/80 dark:text-slate-200 dark:ring-1 dark:ring-slate-800">
        {t("attendance.makeupRule", { date: formatDate(missed.subscription.endDate, language) })}
      </p>

      {options.length === 0 ? (
        <div className="space-y-3">
          <p className="text-sm text-gray-500 dark:text-slate-400">{t("attendance.noMakeupSessions")}</p>
          <Link
            href="/schedule"
            className="text-sm font-semibold text-secondary underline dark:text-accent"
          >
            {t("attendance.createSessionLink")}
          </Link>
        </div>
      ) : (
        <Select
          label={t("attendance.chooseSession")}
          value={sessionId}
          onChange={(e) => setSessionId(e.target.value)}
          options={options.map((s) => ({
            value: s.id,
            label: `${formatDate(datePart(s.startsAt), language)} · ${formatTime(timePart(s.startsAt), language)} · ${
              data.coaches.find((c) => c.id === s.coachId)?.fullName ?? ""
            }`,
          }))}
        />
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onDone}>
          {t("common.cancel")}
        </Button>
        <Button onClick={submit} disabled={!sessionId}>
          {t("attendance.bookMakeup")}
        </Button>
      </div>
    </div>
  );
}

export default function MakeupsPanel() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();
  const [selected, setSelected] = useState<MissedSession | null>(null);

  const rows = getMissedSessions(data, today);

  const columns: Column<MissedSession>[] = [
    {
      key: "swimmer",
      header: t("subs.swimmer"),
      render: (_v, row) => (
        <span className="font-semibold text-primary dark:text-slate-100">
          {data.swimmers.find((s) => s.id === row.enrollment.swimmerId)?.fullName}
        </span>
      ),
    },
    {
      key: "subscription",
      header: t("subs.number"),
      render: (_v, row) => <span dir="ltr">{row.subscription.subscriptionNumber}</span>,
    },
    {
      key: "missedDate",
      header: t("attendance.missedOn"),
      render: (_v, row) => formatDate(row.missedDate, language),
    },
    {
      key: "expires",
      header: t("subs.expiryDate"),
      render: (_v, row) => `${formatDate(row.subscription.endDate, language)} (${t("subs.daysLeft", { count: row.daysLeft })})`,
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) => (
        <Button size="sm" onClick={() => setSelected(row)}>
          {t("attendance.bookMakeup")}
        </Button>
      ),
    },
  ];

  if (rows.length === 0) {
    return <EmptyState title={t("attendance.noMissed")} description={t("attendance.noMissedHint")} />;
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-500 dark:text-slate-400">{t("attendance.makeupsIntro")}</p>
      <DataTable columns={columns} data={rows} rowKey={(r) => r.enrollment.id} minWidth={720} />

      <Modal open={selected !== null} title={t("attendance.bookMakeup")} onClose={() => setSelected(null)}>
        {selected && <MakeupForm missed={selected} onDone={() => setSelected(null)} />}
      </Modal>
    </div>
  );
}
