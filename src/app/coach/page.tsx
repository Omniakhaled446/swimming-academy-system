"use client";

import Link from "next/link";
import { startOfToday } from "@/components/swimmer/swimmerData";
import { PageHeader, Panel, StatCard, btnPrimary } from "@/components/swimmer/ui";
import { useHourlyRate, useMyGroups } from "@/lib/coach/admin";
import { deduction, deductedSessions, useExcuses } from "@/lib/coach/excuses";
import { useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions, pay, totalHours } from "@/lib/coach/sessions";
import { useSwimmers } from "@/lib/coach/swimmers";
import { useCoachT } from "@/lib/coach/i18n";

export default function CoachDashboardPage() {
  const coach = useCurrentCoach();
  const { t, date, range, money, swimmers: swimmersText } = useCoachT();
  const myGroups = useMyGroups(coach?.key);
  const rate = useHourlyRate();
  const swimmers = useSwimmers();
  const answers = useAttendance(coach?.key);
  const excuses = useExcuses(coach?.key);
  const today = startOfToday();

  const earned = monthSessions(today, myGroups).filter(
    (s) => answers[s.id] === "yes" && s.date <= today
  );
  const lost = deductedSessions(monthSessions(today, myGroups), answers, excuses).filter(
    (s) => s.date <= today
  );
  const count = (groupId: number) =>
    swimmers.filter((s) => s.groupIds.includes(groupId)).length;

  const upcoming = monthSessions(today, myGroups).filter((s) => s.date >= today).slice(0, 4);
  const mine = swimmers.filter((s) => myGroups.some((g) => s.groupIds.includes(g.id))).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("dash.welcome", { name: coach?.fullName ?? "" })}
        description={t("dash.overview")}
      />

      {coach && !coach.completed && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-primary dark:border-sky-900/70 dark:bg-[#0f172a] dark:text-slate-100">
          {t("dash.completeInfo")}{" "}
          <Link href="/coach/profile" className="font-semibold underline dark:text-sky-400">
            {t("dash.goProfile")}
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="card" label={t("dash.earned")} value={money(Math.max(0, pay(earned, rate) - deduction(lost.length, rate)))} />
        <StatCard icon="clock" label={t("dash.hours")} value={totalHours(earned)} />
        <StatCard icon="user" label={t("dash.mySwimmers")} value={mine} />
      </div>

      <Panel
        title={t("dash.upcoming")}
        right={<Link href="/coach/schedule" className={btnPrimary}>{t("dash.confirm")}</Link>}
      >
        {upcoming.length === 0 && <p className="text-sm text-gray-400 dark:text-slate-500">{t("dash.noMore")}</p>}
        <ul className="divide-y divide-sky-100 text-sm text-primary dark:divide-slate-800 dark:text-slate-100">
          {upcoming.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
              <p className="w-full font-bold sm:w-40">{date(s.date)}</p>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.group.location}</p>
                <p className="text-xs text-gray-500 dark:text-slate-400">{range(s.group.start, s.group.end)}</p>
              </div>
              <Link href="/coach/swimmers" className="text-gray-500 underline dark:text-slate-400 dark:hover:text-slate-200">
                {swimmersText(count(s.group.id))}
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
