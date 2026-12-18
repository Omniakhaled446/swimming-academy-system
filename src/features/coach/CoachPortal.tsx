"use client";

import Card from "@/components/ui/Card";
import StatCard from "@/components/shared/StatCard";
import { levelKey } from "@/features/academy/constants";
import { calcEarnings, getCoachMonthHours, getCoachSchedule } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { useAuth } from "@/features/auth/session";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatNumber, formatTime, weekdayName } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

export default function CoachPortal() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();
  const auth = useAuth();

  const coachId = auth.status === "authenticated" ? auth.session.linkedId : undefined;
  const coach = data.coaches.find((c) => c.id === coachId);

  if (!coach) {
    return (
      <p className="rounded-xl bg-orange-50 p-4 text-sm text-orange-700 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-1 dark:ring-amber-500/30">
        {t("portal.noRecord")}
      </p>
    );
  }

  const swimmers = data.swimmers.filter((s) => s.coachId === coach.id && s.isActive);
  const hours = getCoachMonthHours(data, coach.id, today.slice(0, 7)).hours;
  const schedule = getCoachSchedule(data, coach.id);
  const upcoming = data.trainingSessions
    .filter((s) => s.coachId === coach.id && s.status === "scheduled" && datePart(s.startsAt) >= today)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 6);
  const sep = language === "ar" ? "، " : ", ";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary dark:text-slate-100">
          {t("portal.greeting", { name: coach.fullName })}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{t("portal.coachSubtitle")}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title={t("coaches.assignedSwimmers")} value={swimmers.length} icon="🏊" />
        <StatCard title={t("coaches.hoursThisMonth")} value={`${formatNumber(hours, language)} ${t("common.hoursShort")}`} icon="⏱️" />
        <StatCard
          title={t("portal.expectedEarnings")}
          value={`${formatNumber(calcEarnings(hours, data.settings.defaultHourlyRate), language)} ${data.settings.currency}`}
          icon="💰"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t("coaches.workingSchedule")}>
          {schedule ? (
            <p className="text-sm text-gray-700 dark:text-slate-200">
              {schedule.requestedDays.map((d) => weekdayName(d, language)).join(sep)} ·{" "}
              {formatTime(schedule.startTime, language)} – {formatTime(schedule.endTime, language)}
            </p>
          ) : (
            <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noSchedule")}</p>
          )}
          <ul className="mt-4 space-y-2">
            {upcoming.map((s) => (
              <li
                key={s.id}
                className="flex justify-between gap-2 rounded-xl border border-gray-100 px-3 py-2 text-sm dark:border-slate-800 dark:bg-[#070d19]/60"
              >
                <span className="font-medium text-gray-700 dark:text-slate-200">{s.title}</span>
                <span className="text-gray-500 dark:text-slate-400">
                  {formatDate(datePart(s.startsAt), language)} · {formatTime(timePart(s.startsAt), language)}
                </span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title={t("coaches.assignedSwimmers")}>
          {swimmers.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noSwimmers")}</p>
          ) : (
            <ul className="space-y-2">
              {swimmers.map((s) => {
                const key = levelKey(s.level);
                return (
                  <li
                    key={s.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-gray-100 px-3 py-2 text-sm dark:border-slate-800 dark:bg-[#070d19]/60"
                  >
                    <span className="font-medium text-gray-700 dark:text-slate-200">{s.fullName}</span>
                    <span className="text-xs text-secondary dark:text-accent">{key ? t(key) : s.level}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
