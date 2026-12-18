"use client";

import { startOfToday } from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, StatCard, TableWrap, td, th } from "@/components/swimmer/ui";
import { useHourlyRate, useMyGroups } from "@/lib/coach/admin";
import { useAttendance } from "@/lib/coach/attendance";
import { deduction, deductedSessions, PENALTY_HOURS, useExcuses } from "@/lib/coach/excuses";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions, pay, totalHours } from "@/lib/coach/sessions";
import { useCoachT } from "@/lib/coach/i18n";

export default function CoachPaymentsPage() {
  const coach = useCurrentCoach();
  const { t, date, range, money } = useCoachT();
  const myGroups = useMyGroups(coach?.key);
  const rate = useHourlyRate();
  const answers = useAttendance(coach?.key);
  const excuses = useExcuses(coach?.key);
  const today = startOfToday();

  const confirmed = monthSessions(today, myGroups).filter((s) => answers[s.id] === "yes");
  // today's and past sessions are earned, later ones are only expected
  const attended = confirmed.filter((s) => s.date <= today);

  // absences without an approved excuse sent 24 hours before cost 2 hours each
  const monthAll = monthSessions(today, myGroups);
  const lost = deductedSessions(monthAll, answers, excuses);
  const lostSoFar = lost.filter((s) => s.date <= today);
  const net = (gross: number, count: number) => Math.max(0, gross - deduction(count, rate));

  return (
    <div className="space-y-6">
      <PageHeader title={t("pay.title")} description={t("pay.desc")} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard icon="card" label={t("pay.earned")} value={money(net(pay(attended, rate), lostSoFar.length))} />
        <StatCard icon="clock" label={t("pay.hours")} value={totalHours(attended)} />
        <StatCard icon="chart" label={t("pay.rate")} value={money(rate)} />
        <StatCard icon="calendar" label={t("pay.expected")} value={money(net(pay(confirmed, rate), lost.length))} />
        <StatCard icon="clock" label={t("pay.deductions", { hours: PENALTY_HOURS })} value={`-${money(deduction(lost.length, rate))}`} />
      </div>

      <h2 className="text-base font-bold text-primary dark:text-slate-100">{t("pay.history")}</h2>
      <TableWrap>
        <thead>
          <tr>
            {(["pay.date", "pay.time", "pay.location", "pay.amount", "pay.status"] as const).map((h) => (
              <th key={h} className={th}>{t(h)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attended.length === 0 && lost.length === 0 && (
            <tr>
              <td className={td} colSpan={5}>{t("pay.confirmHint")}</td>
            </tr>
          )}
          {attended.map((s) => (
            <tr key={s.id}>
              <td className={td}>{date(s.date)}</td>
              <td className={td}>{range(s.group.start, s.group.end)}</td>
              <td className={td}>{s.group.location}</td>
              <td className={`${td} font-bold`}>{money(pay([s], rate))}</td>
              <td className={td}><Badge tone="green">{t("pay.attended")}</Badge></td>
            </tr>
          ))}
          {lost.map((s) => (
            <tr key={s.id}>
              <td className={td}>{date(s.date)}</td>
              <td className={td}>{range(s.group.start, s.group.end)}</td>
              <td className={td}>{s.group.location}</td>
              <td className={`${td} font-bold`}>-{money(deduction(1, rate))}</td>
              <td className={td}><Badge tone="red">{t("pay.absent")}</Badge></td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </div>
  );
}
