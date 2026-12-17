"use client";

import Link from "next/link";
import { fmtDate, startOfToday } from "@/components/swimmer/swimmerData";
import { PageHeader, Panel, StatCard, btnPrimary } from "@/components/swimmer/ui";
import { myGroups } from "@/lib/coach/admin";
import { useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions, pay, totalHours } from "@/lib/coach/sessions";
import { useSwimmers } from "@/lib/coach/swimmers";

export default function CoachDashboardPage() {
  const coach = useCurrentCoach();
  const swimmers = useSwimmers();
  const answers = useAttendance(coach?.key);
  const today = startOfToday();

  const earned = monthSessions(today).filter(
    (s) => answers[s.id] === "yes" && s.date <= today
  );
  const count = (groupId: number) =>
    swimmers.filter((s) => s.groupIds.includes(groupId)).length;

  const upcoming = monthSessions(today).filter((s) => s.date >= today).slice(0, 4);
  const mine = swimmers.filter((s) => myGroups.some((g) => s.groupIds.includes(g.id))).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, Coach ${coach?.fullName ?? ""}! 👋`}
        description="Here's your academy overview"
      />

      {coach && !coach.completed && (
        <div className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-primary">
          Please complete your information in English.{" "}
          <Link href="/coach/profile" className="font-semibold underline">
            Go to My Profile
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="card" label="Earned this month" value={`${pay(earned)} EGP`} />
        <StatCard icon="clock" label="Attended hours" value={totalHours(earned)} />
        <StatCard icon="user" label="My swimmers" value={mine} />
      </div>

      <Panel
        title="Upcoming sessions"
        right={<Link href="/coach/schedule" className={btnPrimary}>Confirm attendance</Link>}
      >
        {upcoming.length === 0 && <p className="text-sm text-gray-400">No more sessions this month.</p>}
        <ul className="divide-y divide-sky-100 text-sm text-primary">
          {upcoming.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-x-6 gap-y-1 py-3">
              <p className="w-full font-bold sm:w-40">{fmtDate(s.date)}</p>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{s.group.location}</p>
                <p className="text-xs text-gray-500">
                  <bdi dir="ltr">{s.group.start} - {s.group.end}</bdi>
                </p>
              </div>
              <Link href="/coach/swimmers" className="text-gray-500 underline">
                {count(s.group.id)} {count(s.group.id) === 1 ? "swimmer" : "swimmers"}
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
