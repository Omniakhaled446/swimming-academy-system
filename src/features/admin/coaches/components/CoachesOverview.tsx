"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import StatusBadge from "@/components/ui/statusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DataTable, { type Column } from "@/components/shared/DataTable";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import SearchInput from "@/components/shared/SearchInput";
import { useToast } from "@/components/shared/Toast";
import { setCoachActive } from "@/features/academy/actions";
import { getCoachMonthHours } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart } from "@/lib/dates";
import { formatNumber } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Coach } from "@/types";
import CoachDetails from "./CoachDetails";
import CoachForm from "./CoachForm";

const PAGE_SIZE = 10;

interface Row {
  coach: Coach;
  swimmers: number;
  upcoming: number;
  hours: number;
}

type Dialog =
  | { type: "form"; coach?: Coach }
  | { type: "details"; coach: Coach }
  | { type: "toggle"; coach: Coach }
  | null;

export default function CoachesOverview() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();

  const [search, setSearch] = useState("");
  const [account, setAccount] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);

  const rows = useMemo<Row[]>(
    () =>
      data.coaches.map((coach) => ({
        coach,
        swimmers: data.swimmers.filter((s) => s.coachId === coach.id && s.isActive).length,
        upcoming: data.trainingSessions.filter(
          (s) =>
            s.coachId === coach.id &&
            s.status === "scheduled" &&
            datePart(s.startsAt) >= today
        ).length,
        hours: getCoachMonthHours(data, coach.id, today.slice(0, 7)).hours,
      })),
    [data, today]
  );

  const filtered = rows.filter(({ coach }) => {
    const q = search.trim().toLowerCase();
    if (q && !`${coach.fullName} ${coach.phone}`.toLowerCase().includes(q)) return false;
    if (account === "active" && !coach.isActive) return false;
    if (account === "inactive" && coach.isActive) return false;
    return true;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const confirmToggle = () => {
    if (dialog?.type !== "toggle") return;
    const { coach } = dialog;
    const result = setCoachActive(coach.id, !coach.isActive);
    if (result.ok) {
      toast.success(t(coach.isActive ? "coaches.deactivated" : "coaches.activated"));
    } else {
      toast.error(t(result.error));
    }
    setDialog(null);
  };

  const columns: Column<Row>[] = [
    {
      key: "name",
      header: t("coaches.fullName"),
      render: (_v, row) => (
        <div>
          <p className="font-semibold text-primary">{row.coach.fullName}</p>
          <p dir="ltr" className="text-start text-xs text-gray-400">
            {row.coach.phone}
          </p>
        </div>
      ),
    },
    { key: "swimmers", header: t("coaches.swimmers") },
    { key: "upcoming", header: t("coaches.upcoming") },
    {
      key: "hours",
      header: t("coaches.hoursThisMonth"),
      render: (_v, row) =>
        `${formatNumber(row.hours, language)} ${t("common.hoursShort")}`,
    },
    {
      key: "isActive",
      header: t("common.status"),
      render: (_v, row) => (
        <StatusBadge status={row.coach.isActive ? "active" : "inactive"} />
      ),
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) => (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDialog({ type: "details", coach: row.coach })}
          >
            {t("common.view")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setDialog({ type: "form", coach: row.coach })}
          >
            {t("common.edit")}
          </Button>
          <Button
            size="sm"
            variant={row.coach.isActive ? "danger" : "secondary"}
            onClick={() => setDialog({ type: "toggle", coach: row.coach })}
          >
            {t(row.coach.isActive ? "common.deactivate" : "common.activate")}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder={t("coaches.search")}
        />
        <div className="sm:w-48">
          <Select
            aria-label={t("common.status")}
            placeholder={t("common.allStatuses")}
            value={account}
            onChange={(e) => {
              setAccount(e.target.value);
              setPage(1);
            }}
            options={[
              { value: "active", label: t("status.active") },
              { value: "inactive", label: t("status.inactive") },
            ]}
          />
        </div>
        <Button onClick={() => setDialog({ type: "form" })}>+ {t("coaches.add")}</Button>
      </div>

      <DataTable
        columns={columns}
        data={visible}
        rowKey={(row) => row.coach.id}
        emptyMessage={t("coaches.empty")}
        minWidth={760}
      />
      <Pagination
        page={safePage}
        pageSize={PAGE_SIZE}
        total={filtered.length}
        onPageChange={setPage}
      />

      <Modal
        open={dialog?.type === "form"}
        title={t(
          dialog?.type === "form" && dialog.coach ? "coaches.edit" : "coaches.add"
        )}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "form" && (
          <CoachForm coach={dialog.coach} onDone={() => setDialog(null)} />
        )}
      </Modal>

      <Modal
        open={dialog?.type === "details"}
        title={dialog?.type === "details" ? dialog.coach.fullName : ""}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "details" && (
          <CoachDetails
            coach={data.coaches.find((c) => c.id === dialog.coach.id) ?? dialog.coach}
            onClose={() => setDialog(null)}
            onEdit={() => setDialog({ type: "form", coach: dialog.coach })}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={dialog?.type === "toggle"}
        title={t(
          dialog?.type === "toggle" && dialog.coach.isActive
            ? "coaches.deactivateTitle"
            : "coaches.activateTitle"
        )}
        message={
          dialog?.type === "toggle"
            ? t(
                dialog.coach.isActive
                  ? "coaches.deactivateMessage"
                  : "coaches.activateMessage",
                { name: dialog.coach.fullName }
              )
            : ""
        }
        tone={dialog?.type === "toggle" && dialog.coach.isActive ? "danger" : "primary"}
        confirmLabel={t(
          dialog?.type === "toggle" && dialog.coach.isActive
            ? "common.deactivate"
            : "common.activate"
        )}
        onConfirm={confirmToggle}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
