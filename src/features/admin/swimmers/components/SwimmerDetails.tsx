"use client";

import Button from "@/components/ui/Button";
import DetailList from "@/components/shared/DetailList";
import StatusBadge, { Badge } from "@/components/ui/statusBadge";
import { levelKey } from "@/features/academy/constants";
import {
  daysLeft,
  getEffectiveStatus,
  getSubscriptionUsage,
} from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Swimmer } from "@/types";

interface Props {
  swimmer: Swimmer;
  onEdit: () => void;
  onClose: () => void;
}

export default function SwimmerDetails({ swimmer, onEdit, onClose }: Props) {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const coach = data.coaches.find((item) => item.id === swimmer.coachId);
  const lvKey = levelKey(swimmer.level);

  const subscriptions = data.subscriptions
    .filter((item) => item.swimmerId === swimmer.id)
    .sort((a, b) => b.startDate.localeCompare(a.startDate));
  const current = subscriptions[0];
  const usage = current ? getSubscriptionUsage(data, current) : null;

  const history = data.enrollments
    .filter((item) => item.swimmerId === swimmer.id && item.status !== "cancelled")
    .map((enrollment) => ({
      enrollment,
      session: data.trainingSessions.find((s) => s.id === enrollment.trainingSessionId),
    }))
    .filter((row) => row.session)
    .sort((a, b) => b.session!.startsAt.localeCompare(a.session!.startsAt))
    .slice(0, 8);

  return (
    <div className="space-y-6">
      <DetailList
        items={[
          { label: t("common.status"), value: <StatusBadge status={swimmer.isActive ? "active" : "inactive"} /> },
          { label: t("swimmers.level"), value: lvKey ? t(lvKey) : swimmer.level },
          { label: t("common.phone"), value: swimmer.phone && <span dir="ltr">{swimmer.phone}</span> },
          { label: t("swimmers.dateOfBirth"), value: swimmer.dateOfBirth && formatDate(swimmer.dateOfBirth, language) },
          { label: t("swimmers.coach"), value: coach?.fullName },
          { label: t("swimmers.joined"), value: formatDate(swimmer.createdAt, language) },
          { label: t("swimmers.guardianName"), value: swimmer.guardianName },
          { label: t("swimmers.guardianPhone"), value: swimmer.guardianPhone && <span dir="ltr">{swimmer.guardianPhone}</span> },
        ]}
      />

      {swimmer.notes && (
        <div className="rounded-xl border border-gray-100 p-3 text-sm text-gray-600 dark:border-slate-800 dark:bg-[#070d19]/60 dark:text-slate-300">
          <p className="mb-1 text-xs font-medium text-gray-500 dark:text-slate-400">{t("common.notes")}</p>
          {swimmer.notes}
        </div>
      )}

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("swimmers.currentSubscription")}</h3>
        {current && usage ? (
          <div className="space-y-3 rounded-xl border border-gray-100 p-4 dark:border-slate-800 dark:bg-[#070d19]/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="ltr" className="text-sm font-bold text-primary dark:text-slate-100">
                {current.subscriptionNumber}
              </span>
              <StatusBadge status={getEffectiveStatus(data, current, today)} />
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300">
              {formatDate(current.startDate, language)} → {formatDate(current.endDate, language)}
              {" · "}
              {t("subs.daysLeft", { count: daysLeft(current, today) })}
            </p>
            <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              {[
                ["subs.used", usage.used],
                ["subs.remaining", usage.remaining],
                ["subs.booked", usage.booked],
                ["subs.missed", usage.missed],
              ].map(([key, value]) => (
                <div
                  key={key as string}
                  className="rounded-lg bg-surface/60 p-2 dark:bg-slate-900 dark:ring-1 dark:ring-slate-800"
                >
                  <p className="text-lg font-bold text-primary dark:text-slate-100">{value}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{t(key as "subs.used")}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("swimmers.noSubscription")}</p>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("swimmers.recentSessions")}</h3>
        {history.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("swimmers.noSessions")}</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#070d19]/60">
            {history.map(({ enrollment, session }) => (
              <li key={enrollment.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                <span className="text-gray-700 dark:text-slate-200">
                  {formatDate(datePart(session!.startsAt), language)} ·{" "}
                  {formatTime(timePart(session!.startsAt), language)}
                </span>
                <span className="flex items-center gap-2">
                  {enrollment.isMakeup && <Badge tone="info">{t("attendance.makeup")}</Badge>}
                  <StatusBadge status={enrollment.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose}>
          {t("common.close")}
        </Button>
        <Button onClick={onEdit}>{t("common.edit")}</Button>
      </div>
    </div>
  );
}
