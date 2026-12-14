"use client";

import Link from "next/link";
import { startOfToday } from "@/components/swimmer/swimmerData";
import { myGroups } from "@/lib/coach/admin";
import { useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions, pay } from "@/lib/coach/sessions";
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

  const cards = [
    {
      title: "My swimmers",
      value: swimmers.filter((s) => myGroups.some((g) => s.groupIds.includes(g.id)))
        .length,
    },
    {
      title: "Sessions today",
      value: myGroups.filter((g) => g.weekday === today.getDay()).length,
    },
    { title: "Earned this month", value: `${pay(earned)} EGP` },
  ];

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold text-primary">
          Welcome back, Coach {coach?.fullName}!
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Your weekly activity at a glance.
        </p>
      </section>

      {coach && !coach.completed && (
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          Please complete your information in English.{" "}
          <Link href="/coach/profile" className="font-semibold underline">
            Go to My Profile
          </Link>
        </div>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div key={card.title} className="rounded-2xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-400">{card.title}</p>
            <p className="mt-3 text-3xl font-bold text-primary">
              <bdi dir="ltr">{card.value}</bdi>
            </p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-primary">Weekly Schedule</h2>
          <Link
            href="/coach/schedule"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Confirm attendance
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface text-primary">
              <tr>
                {["Day", "Time", "Location", "Swimmers"].map((header) => (
                  <th
                    key={header}
                    className={`p-2 text-start sm:p-3 ${
                      header === "Location" ? "hidden sm:table-cell" : ""
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {myGroups.map((g) => (
                <tr key={g.id}>
                  <td className="p-2 sm:p-3">{g.dayLabel}</td>
                  <td className="p-2 sm:p-3">
                    <bdi dir="ltr">
                      {g.start} - {g.end}
                    </bdi>
                    <span className="block text-xs text-gray-400 sm:hidden">
                      {g.location}
                    </span>
                  </td>
                  <td className="hidden p-3 sm:table-cell">{g.location}</td>
                  <td className="p-2 sm:p-3">
                    <Link
                      href="/coach/swimmers"
                      className="font-semibold text-primary underline"
                    >
                      {count(g.id)}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
