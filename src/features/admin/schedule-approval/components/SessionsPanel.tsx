"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import { liveEnrollments } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { TrainingSession } from "@/types";
import SessionDetails from "./SessionDetails";
import SessionForm from "./SessionForm";

const PAGE_SIZE = 10;

export default function SessionsPanel() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const [range, setRange] = useState<"upcoming" | "past" | "all">("upcoming");
  const [coachId, setCoachId] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const filtered = data.trainingSessions
    .filter((s) => {
      const date = datePart(s.startsAt);
      if (range === "upcoming" && date < today) return false;
      if (range === "past" && date >= today) return false;
      if (coachId && s.coachId !== coachId) return false;
      if (status && s.status !== status) return false;
      return true;
    })
    .sort((a, b) =>
      range === "past" ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt)
    );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const columns: Column<TrainingSession>[] = [
    {
      key: "date",
      header: t("common.date"),
      render: (_v, s) => (
        <div>
          <p className="font-semibold text-primary dark:text-slate-100">{formatDate(datePart(s.startsAt), language)}</p>
          <p className="text-xs text-gray-400 dark:text-slate-500">
            {formatTime(timePart(s.startsAt), language)} – {formatTime(timePart(s.endsAt), language)}
          </p>
        </div>
      ),
    },
    { key: "title", header: t("schedule.sessionTitle") },
    {
      key: "coach",
      header: t("schedule.coach"),
      render: (_v, s) => data.coaches.find((c) => c.id === s.coachId)?.fullName ?? "—",
    },
    {
      key: "enrolled",
      header: t("schedule.enrolled"),
      render: (_v, s) => `${liveEnrollments(data, s.id).length}/${s.capacity}`,
    },
    { key: "status", header: t("common.status"), render: (_v, s) => <StatusBadge status={s.status} /> },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, s) => (
        <Button size="sm" variant="outline" onClick={() => setOpenId(s.id)}>
          {t("schedule.manage")}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
          <Select
            aria-label={t("schedule.range")}
            placeholder={null}
            value={range}
            onChange={(e) => {
              setRange(e.target.value as typeof range);
              setPage(1);
            }}
            options={[
              { value: "upcoming", label: t("schedule.upcoming") },
              { value: "past", label: t("schedule.past") },
              { value: "all", label: t("schedule.allDates") },
            ]}
          />
          <Select
            aria-label={t("schedule.coach")}
            placeholder={t("swimmers.allCoaches")}
            value={coachId}
            onChange={(e) => {
              setCoachId(e.target.value);
              setPage(1);
            }}
            options={data.coaches.map((c) => ({ value: c.id, label: c.fullName }))}
          />
          <Select
            aria-label={t("common.status")}
            placeholder={t("common.allStatuses")}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "scheduled", label: t("status.scheduled") },
              { value: "completed", label: t("status.completed") },
              { value: "cancelled", label: t("status.cancelled") },
            ]}
          />
        </div>
        <Button onClick={() => setCreating(true)}>+ {t("schedule.createSession")}</Button>
      </div>

      <DataTable
        columns={columns}
        data={visible}
        rowKey={(s) => s.id}
        emptyMessage={t("schedule.noSessions")}
        minWidth={720}
      />
      <Pagination page={safePage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />

      <Modal open={creating} title={t("schedule.createSession")} onClose={() => setCreating(false)} size="lg">
        {creating && <SessionForm onDone={() => setCreating(false)} />}
      </Modal>

      <Modal open={openId !== null} title={t("schedule.sessionDetails")} onClose={() => setOpenId(null)} size="lg">
        {openId && <SessionDetails sessionId={openId} onClose={() => setOpenId(null)} />}
      </Modal>
    </div>
  );
}
