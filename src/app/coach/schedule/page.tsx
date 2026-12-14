"use client";

import { addDays, fmtDate, startOfToday } from "@/components/swimmer/swimmerData";
import { PageHeader, Panel, btnOutline, btnPrimary } from "@/components/swimmer/ui";
import { myGroups } from "@/lib/coach/admin";
import { Answer, setAttendance, useAttendance } from "@/lib/coach/attendance";
import { useCurrentCoach } from "@/lib/coach/session";
import { DatedSession, monthSessions } from "@/lib/coach/sessions";

const choices: { answer: Answer; label: string }[] = [
  { answer: "yes", label: "Attending" },
  { answer: "no", label: "Not attending" },
];

// "08:00 PM" -> minutes, to keep the rows in time order
const minutes = (time: string) => {
  const [h, m, half] = time.split(/[: ]/);
  return ((Number(h) % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(m);
};

export default function CoachSchedulePage() {
  const coach = useCurrentCoach();
  const answers = useAttendance(coach?.key);
  const today = startOfToday();
  const sessions = monthSessions(today);

  // the current week, starting on Saturday
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - ((today.getDay() + 1) % 7)));
  const times = Array.from(new Set(myGroups.map((g) => g.start))).sort((a, b) => minutes(a) - minutes(b));

  function list(title: string, items: DatedSession[]) {
    return (
      <Panel title={title}>
        {items.length === 0 && <p className="text-sm text-gray-400">No sessions.</p>}

        <ul className="divide-y divide-sky-100">
          {items.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="text-sm">
                <p className="font-bold text-primary">{fmtDate(s.date)}</p>
                <p className="text-gray-500">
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
                    onClick={() => coach && setAttendance(coach.key, s.id, c.answer)}
                    className={answers[s.id] === c.answer ? btnPrimary : btnOutline}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Sessions"
        description="Your schedule is set by the Admin. Confirm your attendance for each session."
      />

      <Panel title="This week">
        <div className="overflow-x-auto">
          <div className="grid min-w-[640px] grid-cols-[80px_repeat(7,minmax(0,1fr))] text-center text-sm text-primary">
            <span />
            {week.map((day) => (
              <div
                key={day.getTime()}
                className={`rounded-t-xl py-2 ${day.getTime() === today.getTime() ? "bg-surface" : ""}`}
              >
                <p className="font-bold">{fmtDate(day).split(" ")[0]}</p>
                <p className="text-xs text-gray-400">{day.getDate()}</p>
              </div>
            ))}

            {times.map((time) => (
              <div key={time} className="contents">
                <span className="border-t border-sky-100 py-3 text-xs font-semibold text-gray-500">{time}</span>
                {week.map((day) => (
                  <div key={day.getTime()} className="space-y-1 border-s border-t border-sky-100 p-1">
                    {myGroups
                      .filter((g) => g.start === time && g.weekday === day.getDay())
                      .map((g) => (
                        <p key={g.id} className="rounded-lg bg-surface px-1 py-1.5 text-xs font-semibold">
                          {g.location}
                        </p>
                      ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {list("Today and upcoming", sessions.filter((s) => s.date >= today))}
      {list("Past sessions", sessions.filter((s) => s.date < today).reverse())}
    </div>
  );
}
