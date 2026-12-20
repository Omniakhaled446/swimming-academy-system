"use client";

import Card from "@/components/ui/Card";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/ui/statusBadge";
import { daysLeft, getEffectiveStatus, getSubscriptionUsage } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { useAuth } from "@/features/auth/session";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

export default function SwimmerPortal() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();
  const auth = useAuth();

  const swimmerId = auth.status === "authenticated" ? auth.session.linkedId : undefined;
  const swimmer = data.swimmers.find((s) => s.id === swimmerId);

  if (!swimmer) {
    return (
      <p className="rounded-xl bg-orange-50 p-4 text-sm text-orange-700 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30">
        {t("portal.noRecord")}
      </p>
    );
  }

  const coach = data.coaches.find((c) => c.id === swimmer.coachId);
  const subscription = data.subscriptions
    .filter((s) => s.swimmerId === swimmer.id)
    .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
  const usage = subscription ? getSubscriptionUsage(data, subscription) : null;
  const status = subscription ? getEffectiveStatus(data, subscription, today) : null;

  const upcoming = data.enrollments
    .filter((e) => e.swimmerId === swimmer.id && (e.status === "booked" || e.status === "makeup_booked"))
    .map((e) => data.trainingSessions.find((s) => s.id === e.trainingSessionId))
    .filter((s): s is NonNullable<typeof s> => Boolean(s) && datePart(s!.startsAt) >= today)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div className="min-w-0 space-y-5 sm:space-y-6">
      <div>
        <h1 className="break-words text-xl font-bold text-primary dark:text-slate-100 sm:text-2xl">
          {t("portal.greeting", { name: swimmer.fullName })}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{t("portal.swimmerSubtitle")}</p>
      </div>

      {subscription && usage && status ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            <StatCard title={t("common.status")} value={<StatusBadge status={status} />} icon="📋" />
            <StatCard title={t("subs.used")} value={`${usage.used}/${usage.total}`} icon="✅" />
            <StatCard title={t("subs.remaining")} value={usage.remaining} icon="🏊" />
            <StatCard
              title={t("subs.expiryDate")}
              value={formatDate(subscription.endDate, language)}
              description={status === "active" ? t("subs.daysLeft", { count: daysLeft(subscription, today) }) : undefined}
              icon="⏰"
            />
          </div>
        </>
      ) : (
        <p className="rounded-xl bg-surface p-4 text-sm text-primary dark:bg-[#0f172a] dark:text-slate-200 dark:ring-1 dark:ring-slate-800">
          {t("swimmers.noSubscription")}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
        <Card title={t("swimmers.coach")}>
          <p className="text-sm font-semibold text-gray-700 dark:text-slate-100">{coach?.fullName ?? "—"}</p>
          {coach && (
            <p dir="ltr" className="mt-1 text-start text-sm text-gray-500 dark:text-slate-400">
              {coach.phone}
            </p>
          )}
        </Card>

        <Card title={t("portal.upcomingSessions")}>
          {upcoming.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noUpcoming")}</p>
          ) : (
            <ul className="space-y-2">
              {upcoming.map((s) => (
                <li
                  key={s.id}
                  className="flex min-w-0 flex-col gap-1 rounded-xl border border-gray-100 px-3 py-2 text-sm dark:border-slate-800 dark:bg-[#070d19]/60 sm:flex-row sm:items-center sm:justify-between sm:gap-2"
                >
                  <span className="break-words font-medium text-gray-700 dark:text-slate-200">{s.title}</span>
                  <span className="text-gray-500 dark:text-slate-400 sm:text-end">
                    {formatDate(datePart(s.startsAt), language)} · {formatTime(timePart(s.startsAt), language)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
