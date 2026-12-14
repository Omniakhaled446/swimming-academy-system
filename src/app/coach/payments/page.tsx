"use client";

import { fmtDate, startOfToday } from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, StatCard, TableWrap, td, th } from "@/components/swimmer/ui";
import { HOURLY_RATE } from "@/lib/coach/admin";
import { useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions, pay, totalHours } from "@/lib/coach/sessions";

export default function CoachPaymentsPage() {
  const coach = useCurrentCoach();
  const answers = useAttendance(coach?.key);
  const today = startOfToday();

  const confirmed = monthSessions(today).filter((s) => answers[s.id] === "yes");
  // today's and past sessions are earned, later ones are only expected
  const attended = confirmed.filter((s) => s.date <= today);

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Attended hours × hourly rate, for this month." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="card" label="Earned so far" value={`${pay(attended)} EGP`} />
        <StatCard icon="clock" label="Attended hours" value={totalHours(attended)} />
        <StatCard icon="chart" label="Hourly rate" value={`${HOURLY_RATE} EGP`} />
        <StatCard icon="calendar" label="Expected this month" value={`${pay(confirmed)} EGP`} />
      </div>

      <h2 className="text-base font-bold text-primary">Payment history</h2>
      <TableWrap>
        <thead>
          <tr>
            {["Date", "Time", "Location", "Amount", "Status"].map((h) => (
              <th key={h} className={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {attended.length === 0 && (
            <tr>
              <td className={td} colSpan={5}>Confirm your attendance in My Sessions.</td>
            </tr>
          )}
          {attended.map((s) => (
            <tr key={s.id}>
              <td className={td}>{fmtDate(s.date)}</td>
              <td className={td}><bdi dir="ltr">{s.group.start} - {s.group.end}</bdi></td>
              <td className={td}>{s.group.location}</td>
              <td className={`${td} font-bold`}>{pay([s])} EGP</td>
              <td className={td}><Badge tone="green">Attended</Badge></td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </div>
  );
}
