"use client";

import { fmtDate, startOfToday } from "@/components/swimmer/swimmerData";
import { Answer, setAttendance, useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { DatedSession, monthSessions } from "@/lib/coach/sessions";

const choices: { answer: Answer; label: string; active: string }[] = [
  { answer: "yes", label: "Attending", active: "bg-success text-white" },
  { answer: "no", label: "Not attending", active: "bg-danger text-white" },
];

export default function CoachSchedulePage() {
  const coach = useCurrentCoach();
  const answers = useAttendance(coach?.key);
  const today = startOfToday();
  const sessions = monthSessions(today);

  function list(title: string, items: DatedSession[]) {
    return (
      <section className="rounded-2xl bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-bold text-primary">{title}</h2>

        {items.length === 0 && (
          <p className="text-sm text-gray-400">No sessions.</p>
        )}

        <div className="space-y-3">
          {items.map((s) => (
            <div
              key={s.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4"
            >
              <div>
                <p className="font-semibold">{fmtDate(s.date)}</p>
                <p className="text-sm text-gray-500">
                  <bdi dir="ltr">
                    {s.group.start} - {s.group.end} | {s.group.location}
                  </bdi>
                </p>
              </div>

              <div className="flex gap-2">
                {choices.map((c) => (
                  <button
                    key={c.answer}
                    type="button"
                    aria-pressed={answers[s.id] === c.answer}
                    onClick={() =>
                      coach && setAttendance(coach.key, s.id, c.answer)
                    }
                    className={`rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold ${
                      answers[s.id] === c.answer
                        ? c.active
                        : "bg-white text-gray-600"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Sessions</h1>
        <p className="mt-2 text-sm text-gray-500">
          Your schedule is set by the Admin. Confirm your attendance for each
          session.
        </p>
      </div>

      {list("Today and upcoming", sessions.filter((s) => s.date >= today))}
      {list("Past sessions", sessions.filter((s) => s.date < today).reverse())}
    </div>
  );
}
