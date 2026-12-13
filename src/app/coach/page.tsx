
"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mockAttendance } from "@/lib/coach/mockData";
import SessionCard from "@/components/coach/SessionCard";
import { useCurrentCoach } from "@/lib/coach/session";
import { useCoachSessions, weekDays } from "@/lib/coach/schedule";

export default function CoachDashboardPage() {
  const router = useRouter();
  const coach = useCurrentCoach();
  const sessions = useCoachSessions(coach?.key);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });

  const totalSwimmers = useMemo(
    () =>
      new Set(
        sessions.flatMap((session) =>
          session.swimmers.map((swimmer) => swimmer.id)
        )
      ).size,
    [sessions]
  );

  const todaySessions = sessions.filter((session) => session.day === today);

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

          <div className="space-y-3">
            {weekDays
              .filter((day) => sessions.some((s) => s.day === day))
              .map((day) => (
                <div key={day} className="rounded-xl bg-gray-50 p-3">
                  <p className="text-sm font-semibold text-primary">{day}</p>
                  {sessions
                    .filter((s) => s.day === day)
                    .map((s) => (
                      <div
                        key={s.id}
                        className="mt-2 flex flex-wrap justify-between gap-2 text-sm text-gray-500"
                      >
                        <span>{s.title}</span>
                        <span>
                          {s.startTime} - {s.endTime}
                        </span>
                        <span>{s.swimmers.length} swimmers</span>
                      </div>
                    ))}
                </div>
              ))}

            {sessions.length === 0 && (
              <p className="text-sm text-gray-400">No sessions scheduled.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
