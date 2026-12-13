
"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { mockSessions, mockAttendance } from "@/lib/coach/mockData";
import SessionCard from "@/components/coach/SessionCard";

const days = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
] as const;

export default function CoachDashboardPage() {
  const router = useRouter();

  const totalSwimmers = useMemo(
    () =>
      new Set(
        mockSessions.flatMap((session) =>
          session.swimmers.map((swimmer) => swimmer.id)
        )
      ).size,
    []
  );

  const todaySessions = mockSessions.filter(
    (session) => session.day === "Friday"
  );

  const totalAttendance = mockAttendance.filter(
    (record) => record.status === "Present"
  ).length;

  const totalAbsent = mockAttendance.filter(
    (record) => record.status === "Absent"
  ).length;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold text-primary">
          Welcome back, Coach Ahmed!
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Your weekly activity at a glance.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            title: "Total Swimmers",
            value: totalSwimmers,
            description: "Across your sessions",
          },
          {
            title: "Sessions Today",
            value: todaySessions.length,
            description: "Scheduled sessions",
          },
          {
            title: "Attendance Today",
            value: totalAttendance,
            description: "Recorded attendance",
          },
          {
            title: "Absent Today",
            value: totalAbsent,
            description: "Recorded absences",
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-400">{item.title}</p>
            <p className="mt-3 text-3xl font-bold text-primary">
              {item.value}
            </p>
            <p className="mt-2 text-xs text-gray-400">
              {item.description}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary">
                Todays Sessions
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Your scheduled training sessions
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {todaySessions.length > 0 ? (
              todaySessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onViewSwimmers={() =>
                    router.push("/coach/swimmers")
                  }
                />
              ))
            ) : (
              <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-400">
                No sessions scheduled today.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary">
                Weekly Schedule
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Your training sessions by day
              </p>
            </div>

            <button
              onClick={() => router.push("/coach/schedule")}
              className="text-sm font-semibold text-primary hover:underline"
            >
              View full schedule
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {days.map((day) => {
              const count = mockSessions.filter(
                (session) => session.day === day
              ).length;

              return (
                <div
                  key={day}
                  className="rounded-xl bg-gray-50 p-2 text-center"
                >
                  <p className="text-xs font-semibold text-gray-500">
                    {day.slice(0, 3)}
                  </p>
                  <p className="mt-2 text-lg font-bold text-primary">
                    {count}
                  </p>
                </div>
              );
            })}
          </div>

          <p className="mt-5 text-xs text-gray-400">
            Numbers represent scheduled sessions.
          </p>
        </div>
      </section>
    </div>
  );
}
