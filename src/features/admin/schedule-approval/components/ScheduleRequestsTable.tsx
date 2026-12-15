"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { useToast } from "@/components/shared/Toast";
import { reviewScheduleRequest } from "@/features/academy/actions";
import { useAcademy } from "@/features/academy/store";
import { formatDate, formatTime, weekdayName } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { ScheduleRequest } from "@/types";

export default function ScheduleRequestsTable() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const { scheduleRequests, coaches } = useAcademy();
  const [filter, setFilter] = useState("");

  const sep = language === "ar" ? "، " : ", ";
  const rows = [...scheduleRequests]
    .filter((r) => !filter || r.status === filter)
    .sort((a, b) => b.submissionDate.localeCompare(a.submissionDate));

  const review = (id: string, status: "approved" | "rejected") => {
    const result = reviewScheduleRequest(id, status);
    if (result.ok) toast.success(t(status === "approved" ? "schedule.approved" : "schedule.rejected"));
    else toast.error(t(result.error));
  };

  const columns: Column<ScheduleRequest>[] = [
    {
      key: "coach",
      header: t("schedule.coach"),
      render: (_v, row) => (
        <div>
          <p className="font-semibold text-primary">
            {coaches.find((c) => c.id === row.coachId)?.fullName ?? "—"}
          </p>
          {row.notes && <p className="max-w-56 whitespace-normal text-xs text-gray-400">{row.notes}</p>}
        </div>
      ),
    },
    {
      key: "requestType",
      header: t("schedule.requestType"),
      render: (_v, row) => t(row.requestType === "new" ? "schedule.typeNew" : "schedule.typeEdit"),
    },
    {
      key: "requestedDays",
      header: t("schedule.requestedDays"),
      render: (_v, row) => row.requestedDays.map((d) => weekdayName(d, language)).join(sep),
    },
    {
      key: "hours",
      header: t("schedule.workingHours"),
      render: (_v, row) => `${formatTime(row.startTime, language)} – ${formatTime(row.endTime, language)}`,
    },
    {
      key: "submissionDate",
      header: t("schedule.submitted"),
      render: (_v, row) => formatDate(row.submissionDate, language),
    },
    { key: "status", header: t("common.status"), render: (_v, row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) =>
        row.status === "pending" ? (
          <div className="flex gap-2">
            <Button size="sm" onClick={() => review(row.id, "approved")}>
              {t("schedule.approve")}
            </Button>
            <Button size="sm" variant="danger" onClick={() => review(row.id, "rejected")}>
              {t("schedule.reject")}
            </Button>
          </div>
        ) : (
          <span className="text-gray-400">{t("schedule.reviewed")}</span>
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="sm:w-56">
        <Select
          aria-label={t("common.status")}
          placeholder={t("common.allStatuses")}
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          options={[
            { value: "pending", label: t("status.pending") },
            { value: "approved", label: t("status.approved") },
            { value: "rejected", label: t("status.rejected") },
          ]}
        />
      </div>
      <DataTable
        columns={columns}
        data={rows}
        rowKey={(row) => row.id}
        emptyMessage={t("schedule.noRequests")}
        minWidth={900}
      />
    </div>
  );
}
