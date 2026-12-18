"use client";

import Button from "@/components/ui/Button";
import DetailList from "@/components/shared/DetailList";
import StatusBadge from "@/components/ui/statusBadge";
import { levelKey } from "@/features/academy/constants";
import { getCoachMonthHours, getCoachSchedule } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, timePart } from "@/lib/dates";
import { formatDate, formatNumber, formatTime, weekdayName } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Coach } from "@/types";

interface Props {
  coach: Coach;
  onEdit: () => void;
  onClose: () => void;
}

export default function CoachDetails({ coach, onEdit, onClose }: Props) {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const schedule = getCoachSchedule(data, coach.id);
  const month = today.slice(0, 7);
  const hours = getCoachMonthHours(data, coach.id, month).hours;

  const swimmers = data.swimmers.filter((s) => s.coachId === coach.id && s.isActive);
  const byLevel = new Map<string, typeof swimmers>();
  for (const swimmer of swimmers) {
    const key = swimmer.level ?? "";
    byLevel.set(key, [...(byLevel.get(key) ?? []), swimmer]);
  }

  const upcoming = data.trainingSessions
    .filter(
      (s) => s.coachId === coach.id && s.status === "scheduled" && datePart(s.startsAt) >= today
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <DetailList
        items={[
          { label: t("common.status"), value: <StatusBadge status={coach.isActive ? "active" : "inactive"} /> },
          { label: t("common.phone"), value: <span dir="ltr">{coach.phone}</span> },
          { label: t("swimmers.dateOfBirth"), value: coach.dateOfBirth && formatDate(coach.dateOfBirth, language) },
          { label: t("coaches.hoursThisMonth"), value: `${formatNumber(hours, language)} ${t("common.hoursShort")}` },
        ]}
      />

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("coaches.workingSchedule")}</h3>
        {schedule ? (
          <div className="rounded-xl border border-gray-100 p-4 text-sm text-gray-700 dark:border-slate-800 dark:bg-[#070d19]/60 dark:text-slate-200">
            <p className="font-semibold">
              {schedule.requestedDays.map((d) => weekdayName(d, language)).join(language === "ar" ? "، " : ", ")}
            </p>
            <p className="mt-1 text-gray-500 dark:text-slate-400">
              {formatTime(schedule.startTime, language)} – {formatTime(schedule.endTime, language)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noSchedule")}</p>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">
          {t("coaches.assignedSwimmers")} ({swimmers.length})
        </h3>
        {swimmers.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noSwimmers")}</p>
        ) : (
          <div className="space-y-3">
            {[...byLevel.entries()].map(([level, list]) => {
              const key = levelKey(level);
              return (
                <div
                  key={level}
                  className="rounded-xl border border-gray-100 p-3 dark:border-slate-800 dark:bg-[#070d19]/60"
                >
                  <p className="mb-2 text-xs font-bold text-secondary dark:text-accent">
                    {key ? t(key) : level || t("coaches.noLevel")} ({list.length})
                  </p>
                  <p className="text-sm text-gray-700 dark:text-slate-200">
                    {list.map((s) => s.fullName).join(language === "ar" ? "، " : ", ")}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("coaches.upcomingSessions")}</h3>
        {upcoming.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("coaches.noUpcoming")}</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#070d19]/60">
            {upcoming.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-2 px-4 py-3 text-sm">
                <span className="font-medium text-gray-700 dark:text-slate-200">{s.title}</span>
                <span className="text-gray-500 dark:text-slate-400">
                  {formatDate(datePart(s.startsAt), language)} · {formatTime(timePart(s.startsAt), language)}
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
