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
import { setSwimmerActive } from "@/features/academy/actions";
import { LEVELS, levelKey } from "@/features/academy/constants";
import { getEffectiveStatus, getSubscriptionUsage } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import type { Subscription, SubscriptionStatus, Swimmer } from "@/types";
import SwimmerDetails from "./SwimmerDetails";
import SwimmerForm from "./SwimmerForm";

const PAGE_SIZE = 10;

interface Row {
  swimmer: Swimmer;
  coachName?: string;
  subscription?: Subscription;
  status?: SubscriptionStatus;
  used: number;
  total: number;
}

type Dialog =
  | { type: "form"; swimmer?: Swimmer }
  | { type: "details"; swimmer: Swimmer }
  | { type: "toggle"; swimmer: Swimmer }
  | null;

export default function SwimmersOverview() {
  const { t } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();

  const [search, setSearch] = useState("");
  const [level, setLevel] = useState("");
  const [coachId, setCoachId] = useState("");
  const [account, setAccount] = useState("");
  const [subStatus, setSubStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);

  const rows = useMemo<Row[]>(() => {
    return data.swimmers.map((swimmer) => {
      const subscription = data.subscriptions
        .filter((item) => item.swimmerId === swimmer.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
      const usage = subscription ? getSubscriptionUsage(data, subscription) : null;
      return {
        swimmer,
        coachName: data.coaches.find((c) => c.id === swimmer.coachId)?.fullName,
        subscription,
        status: subscription ? getEffectiveStatus(data, subscription, today) : undefined,
        used: usage?.used ?? 0,
        total: usage?.total ?? 0,
      };
    });
  }, [data, today]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(({ swimmer, status }) => {
      if (q && !`${swimmer.fullName} ${swimmer.phone ?? ""}`.toLowerCase().includes(q)) return false;
      if (level && swimmer.level !== level) return false;
      if (coachId && swimmer.coachId !== coachId) return false;
      if (account === "active" && !swimmer.isActive) return false;
      if (account === "inactive" && swimmer.isActive) return false;
      if (subStatus === "none" ? status !== undefined : subStatus && status !== subStatus) return false;
      return true;
    });
  }, [rows, search, level, coachId, account, subStatus]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const onFilter = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const confirmToggle = () => {
    if (dialog?.type !== "toggle") return;
    const { swimmer } = dialog;
    const result = setSwimmerActive(swimmer.id, !swimmer.isActive);
    if (result.ok) toast.success(t(swimmer.isActive ? "swimmers.deactivated" : "swimmers.activated"));
    else toast.error(t(result.error));
    setDialog(null);
  };

  const columns: Column<Row>[] = [
    {
      key: "name",
      header: t("swimmers.fullName"),
      render: (_v, row) => (
        <div>
          <p className="font-semibold text-primary dark:text-slate-100">{row.swimmer.fullName}</p>
          {row.swimmer.phone && (
            <p dir="ltr" className="text-start text-xs text-gray-400 dark:text-slate-400">{row.swimmer.phone}</p>
          )}
        </div>
      ),
    },
    {
      key: "level",
      header: t("swimmers.level"),
      render: (_v, row) => {
        const key = levelKey(row.swimmer.level);
        return key ? t(key) : (row.swimmer.level ?? "—");
      },
    },
    { key: "coach", header: t("swimmers.coach"), render: (_v, row) => row.coachName ?? "—" },
    {
      key: "subscription",
      header: t("nav.subscriptions"),
      render: (_v, row) =>
        row.status ? (
          <div className="flex items-center gap-2">
            <StatusBadge status={row.status} />
            <span className="text-xs text-gray-500 dark:text-slate-400">{row.used}/{row.total}</span>
          </div>
        ) : (
          <span className="text-gray-400 dark:text-slate-500">{t("swimmers.noSubscription")}</span>
        ),
    },
    {
      key: "isActive",
      header: t("common.status"),
      render: (_v, row) => <StatusBadge status={row.swimmer.isActive ? "active" : "inactive"} />,
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setDialog({ type: "details", swimmer: row.swimmer })}>
            {t("common.view")}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setDialog({ type: "form", swimmer: row.swimmer })}>
            {t("common.edit")}
          </Button>
          <Button
            size="sm"
            variant={row.swimmer.isActive ? "danger" : "secondary"}
            onClick={() => setDialog({ type: "toggle", swimmer: row.swimmer })}
          >
            {t(row.swimmer.isActive ? "common.deactivate" : "common.activate")}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <SearchInput value={search} onChange={onFilter(setSearch)} placeholder={t("swimmers.search")} />
        <div className="grid grid-cols-2 gap-3 lg:flex lg:w-auto">
          <Select
            aria-label={t("swimmers.level")}
            placeholder={t("swimmers.allLevels")}
            value={level}
            onChange={(e) => onFilter(setLevel)(e.target.value)}
            options={LEVELS.map((l) => ({ value: l, label: t(levelKey(l)!) }))}
          />
          <Select
            aria-label={t("swimmers.coach")}
            placeholder={t("swimmers.allCoaches")}
            value={coachId}
            onChange={(e) => onFilter(setCoachId)(e.target.value)}
            options={data.coaches.map((c) => ({ value: c.id, label: c.fullName }))}
          />
          <Select
            aria-label={t("common.status")}
            placeholder={t("common.allStatuses")}
            value={account}
            onChange={(e) => onFilter(setAccount)(e.target.value)}
            options={[
              { value: "active", label: t("status.active") },
              { value: "inactive", label: t("status.inactive") },
            ]}
          />
          <Select
            aria-label={t("nav.subscriptions")}
            placeholder={t("swimmers.allSubscriptions")}
            value={subStatus}
            onChange={(e) => onFilter(setSubStatus)(e.target.value)}
            options={[
              { value: "active", label: t("status.active") },
              { value: "expired", label: t("status.expired") },
              { value: "completed", label: t("status.completed") },
              { value: "cancelled", label: t("status.cancelled") },
              { value: "none", label: t("swimmers.noSubscription") },
            ]}
          />
        </div>
        <Button className="lg:shrink-0" onClick={() => setDialog({ type: "form" })}>
          + {t("swimmers.add")}
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={visible}
        rowKey={(row) => row.swimmer.id}
        emptyMessage={t("swimmers.empty")}
        minWidth={820}
      />

      <Pagination page={safePage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />

      <Modal
        open={dialog?.type === "form"}
        title={t(dialog?.type === "form" && dialog.swimmer ? "swimmers.edit" : "swimmers.add")}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "form" && (
          <SwimmerForm swimmer={dialog.swimmer} onDone={() => setDialog(null)} />
        )}
      </Modal>

      <Modal
        open={dialog?.type === "details"}
        title={dialog?.type === "details" ? dialog.swimmer.fullName : ""}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "details" && (
          <SwimmerDetails
            swimmer={data.swimmers.find((s) => s.id === dialog.swimmer.id) ?? dialog.swimmer}
            onClose={() => setDialog(null)}
            onEdit={() => setDialog({ type: "form", swimmer: dialog.swimmer })}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={dialog?.type === "toggle"}
        title={t(dialog?.type === "toggle" && dialog.swimmer.isActive ? "swimmers.deactivateTitle" : "swimmers.activateTitle")}
        message={
          dialog?.type === "toggle"
            ? t(dialog.swimmer.isActive ? "swimmers.deactivateMessage" : "swimmers.activateMessage", {
                name: dialog.swimmer.fullName,
              })
            : ""
        }
        tone={dialog?.type === "toggle" && dialog.swimmer.isActive ? "danger" : "primary"}
        confirmLabel={t(dialog?.type === "toggle" && dialog.swimmer.isActive ? "common.deactivate" : "common.activate")}
        onConfirm={confirmToggle}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
