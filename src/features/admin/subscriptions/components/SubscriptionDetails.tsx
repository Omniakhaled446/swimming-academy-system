"use client";

import Button from "@/components/ui/Button";
import DetailList from "@/components/shared/DetailList";
import StatusBadge, { Badge } from "@/components/ui/statusBadge";
import {
  daysLeft,
  getEffectiveStatus,
  getSubscriptionUsage,
  SUBSCRIPTION_DURATION_DAYS,
} from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, diffDays, timePart } from "@/lib/dates";
import { formatDate, formatNumber, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Subscription } from "@/types";

function Progress({ label, value, max, text }: { label: string; value: number; max: number; text: string }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-gray-500 dark:text-slate-400">
        <span>{label}</span>
        <span className="font-semibold text-primary dark:text-slate-100">{text}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-slate-800"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default function SubscriptionDetails({
  subscription,
  onClose,
}: {
  subscription: Subscription;
  onClose: () => void;
}) {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const swimmer = data.swimmers.find((s) => s.id === subscription.swimmerId);
  const usage = getSubscriptionUsage(data, subscription);
  const status = getEffectiveStatus(data, subscription, today);
  const elapsed = Math.min(
    SUBSCRIPTION_DURATION_DAYS,
    Math.max(0, diffDays(subscription.startDate, today))
  );

  return (
    <div className="space-y-6">
      <DetailList
        items={[
          { label: t("subs.number"), value: <span dir="ltr">{subscription.subscriptionNumber}</span> },
          { label: t("common.status"), value: <StatusBadge status={status} /> },
          { label: t("subs.swimmer"), value: swimmer?.fullName },
          {
            label: t("subs.price"),
            value:
              subscription.price !== undefined &&
              `${formatNumber(subscription.price, language)} ${data.settings.currency}`,
          },
          { label: t("subs.startDate"), value: formatDate(subscription.startDate, language) },
          { label: t("subs.expiryDate"), value: formatDate(subscription.endDate, language) },
        ]}
      />

      <div className="space-y-4 rounded-xl border border-gray-100 p-4 dark:border-slate-800 dark:bg-[#070d19]/60">
        <Progress
          label={t("subs.timeProgress")}
          value={elapsed}
          max={SUBSCRIPTION_DURATION_DAYS}
          text={t("subs.daysLeft", { count: daysLeft(subscription, today) })}
        />
        <Progress
          label={t("subs.sessionsProgress")}
          value={usage.used}
          max={usage.total}
          text={`${usage.used}/${usage.total}`}
        />
        <div className="grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          {(
            [
              ["subs.used", usage.used],
              ["subs.remaining", usage.remaining],
              ["subs.booked", usage.booked],
              ["subs.missed", usage.missed],
            ] as const
          ).map(([key, value]) => (
            <div
              key={key}
              className="rounded-lg bg-surface/60 p-2 dark:bg-[#0f172a] dark:ring-1 dark:ring-slate-800"
            >
              <p className="text-lg font-bold text-primary dark:text-slate-100">{value}</p>
              <p className="text-xs text-gray-500 dark:text-slate-400">{t(key)}</p>
            </div>
          ))}
        </div>
      </div>

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("subs.sessionsList")}</h3>
        {usage.slots.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("subs.noSessionsYet")}</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#070d19]/60">
            {usage.slots.map((slot) => {
              const session = data.trainingSessions.find((s) => s.id === slot.original.trainingSessionId);
              const makeupSession = slot.makeup
                ? data.trainingSessions.find((s) => s.id === slot.makeup!.trainingSessionId)
                : undefined;
              return (
                <li key={slot.original.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                  <span className="text-gray-700 dark:text-slate-200">
                    {session && `${formatDate(datePart(session.startsAt), language)} · ${formatTime(timePart(session.startsAt), language)}`}
                    {makeupSession && (
                      <span className="block text-xs text-gray-500 dark:text-slate-400">
                        {t("attendance.makeup")}: {formatDate(datePart(makeupSession.startsAt), language)}
                      </span>
                    )}
                  </span>
                  <span className="flex items-center gap-2">
                    {slot.state === "missed" && <Badge tone="danger">{t("subs.missedSlot")}</Badge>}
                    {slot.state === "used" && <Badge tone="success">{t("subs.usedSlot")}</Badge>}
                    {slot.state === "booked" && <Badge tone="info">{t("status.booked")}</Badge>}
                    {slot.state === "makeup_booked" && <Badge tone="info">{t("status.makeup_booked")}</Badge>}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="flex justify-end">
        <Button variant="outline" onClick={onClose}>
          {t("common.close")}
        </Button>
      </div>
    </div>
  );
}
