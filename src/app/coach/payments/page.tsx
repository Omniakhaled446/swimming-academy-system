"use client";

import { fmtDate, startOfToday } from "@/components/swimmer/swimmerData";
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

  const cards = [
    { title: "Hourly rate", value: `${HOURLY_RATE} EGP` },
    { title: "Attended hours", value: totalHours(attended) },
    { title: "Earned so far", value: `${pay(attended)} EGP` },
    { title: "Expected this month", value: `${pay(confirmed)} EGP` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Payments</h1>
        <p className="mt-2 text-sm text-gray-500">
          Attended hours × hourly rate, for this month.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.title} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-400">{card.title}</p>
            <p className="mt-3 text-2xl font-bold text-primary">
              <bdi dir="ltr">{card.value}</bdi>
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-primary">Attended sessions</h2>

        {attended.length === 0 ? (
          <p className="text-sm text-gray-400">
            Confirm your attendance in My Sessions.
          </p>
        ) : (
          <ul className="divide-y divide-gray-100 text-sm">
            {attended.map((s) => (
              <li key={s.id} className="flex flex-wrap justify-between gap-2 py-3">
                <span>{fmtDate(s.date)}</span>
                <span className="text-gray-500">
                  <bdi dir="ltr">
                    {s.group.start} - {s.group.end} | {s.group.location}
                  </bdi>
                </span>
                <bdi dir="ltr" className="font-semibold">
                  {pay([s])} EGP
                </bdi>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
