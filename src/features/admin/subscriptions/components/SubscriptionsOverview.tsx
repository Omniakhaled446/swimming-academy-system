"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import Modal from "@/components/shared/Modal";
import Pagination from "@/components/shared/Pagination";
import SearchInput from "@/components/shared/SearchInput";
import { useToast } from "@/components/shared/Toast";
import { cancelSubscription } from "@/features/academy/actions";
import {
  daysLeft,
  getEffectiveStatus,
  getSubscriptionUsage,
} from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { addDays } from "@/lib/dates";
import { useTranslation } from "@/lib/i18n";
import type { Subscription } from "@/types";
import SubscriptionDetails from "./SubscriptionDetails";
import SubscriptionForm from "./SubscriptionForm";
import SubscriptionStats from "./SubscriptionStats";
import SubscriptionsTable, { type SubscriptionRow } from "./SubscriptiondTable";

const PAGE_SIZE = 10;

type Dialog =
  | { type: "form"; swimmerId?: string; start: string }
  | { type: "details"; subscription: Subscription }
  | { type: "cancel"; subscription: Subscription }
  | null;

export default function SubscriptionsOverview() {
  const { t } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);

  const reminderDays = data.notificationSettings.expiryReminderDays;

  const rows = useMemo<SubscriptionRow[]>(
    () =>
      [...data.subscriptions]
        .sort((a, b) => b.startDate.localeCompare(a.startDate))
        .map((subscription) => {
          const usage = getSubscriptionUsage(data, subscription);
          const effective = getEffectiveStatus(data, subscription, today);
          const left = daysLeft(subscription, today);
          // Only the newest subscription of a swimmer can be renewed.
          const isLatest = !data.subscriptions.some(
            (other) =>
              other.swimmerId === subscription.swimmerId &&
              other.startDate > subscription.startDate
          );
          return {
            subscription,
            swimmerName:
              data.swimmers.find((s) => s.id === subscription.swimmerId)?.fullName ?? "—",
            status: effective,
            used: usage.used,
            total: usage.total,
            remaining: usage.remaining,
            missed: usage.missed,
            daysLeft: left,
            canRenew:
              isLatest &&
              effective !== "cancelled" &&
              (effective !== "active" || left <= reminderDays),
          };
        }),
    [data, today, reminderDays]
  );

  const stats = {
    total: rows.length,
    active: rows.filter((r) => r.status === "active").length,
    expiring: rows.filter((r) => r.status === "active" && r.daysLeft <= reminderDays).length,
    expired: rows.filter((r) => r.status === "expired").length,
  };

  const filtered = rows.filter((row) => {
    const q = search.trim().toLowerCase();
    if (q && !`${row.swimmerName} ${row.subscription.subscriptionNumber}`.toLowerCase().includes(q)) {
      return false;
    }
    if (status === "expiring") return row.status === "active" && row.daysLeft <= reminderDays;
    return !status || row.status === status;
  });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openRenew = (subscription: Subscription) => {
    // An active subscription is renewed from the day after it ends.
    const stillActive = getEffectiveStatus(data, subscription, today) === "active";
    setDialog({
      type: "form",
      swimmerId: subscription.swimmerId,
      start: stillActive ? addDays(subscription.endDate, 1) : today,
    });
  };

  const confirmCancel = () => {
    if (dialog?.type !== "cancel") return;
    const result = cancelSubscription(dialog.subscription.id);
    if (result.ok) toast.success(t("subs.cancelled"));
    else toast.error(t(result.error));
    setDialog(null);
  };

  return (
    <div className="space-y-6">
      <SubscriptionStats {...stats} />

      <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-none dark:ring-1 dark:ring-slate-800">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("subs.all")}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t("subs.allDescription")}</p>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end">
          <SearchInput
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder={t("subs.search")}
          />
          <div className="sm:w-52">
            <Select
              aria-label={t("common.status")}
              placeholder={t("common.allStatuses")}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={[
                { value: "active", label: t("status.active") },
                { value: "expiring", label: t("subs.expiringSoon") },
                { value: "expired", label: t("status.expired") },
                { value: "completed", label: t("status.completed") },
                { value: "cancelled", label: t("status.cancelled") },
              ]}
            />
          </div>
          <Button onClick={() => setDialog({ type: "form", start: today })}>
            + {t("subs.create")}
          </Button>
        </div>

        <div className="space-y-4">
          <SubscriptionsTable
            rows={visible}
            onView={(subscription) => setDialog({ type: "details", subscription })}
            onRenew={openRenew}
            onCancel={(subscription) => setDialog({ type: "cancel", subscription })}
          />
          <Pagination page={safePage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
        </div>
      </div>

      <Modal
        open={dialog?.type === "form"}
        title={t(dialog?.type === "form" && dialog.swimmerId ? "subs.renewTitle" : "subs.create")}
        onClose={() => setDialog(null)}
      >
        {dialog?.type === "form" && (
          <SubscriptionForm
            swimmerId={dialog.swimmerId}
            defaultStart={dialog.start}
            onDone={() => setDialog(null)}
          />
        )}
      </Modal>

      <Modal
        open={dialog?.type === "details"}
        title={t("subs.details")}
        onClose={() => setDialog(null)}
        size="lg"
      >
        {dialog?.type === "details" && (
          <SubscriptionDetails subscription={dialog.subscription} onClose={() => setDialog(null)} />
        )}
      </Modal>

      <ConfirmDialog
        open={dialog?.type === "cancel"}
        title={t("subs.cancelTitle")}
        message={
          dialog?.type === "cancel"
            ? t("subs.cancelMessage", { number: dialog.subscription.subscriptionNumber })
            : ""
        }
        tone="danger"
        confirmLabel={t("subs.cancel")}
        onConfirm={confirmCancel}
        onCancel={() => setDialog(null)}
      />
    </div>
  );
}
