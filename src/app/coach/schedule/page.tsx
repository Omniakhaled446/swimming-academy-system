"use client";

import { useState } from "react";
import TimeInput from "@/components/coach/TimeInput";
import Button from "@/components/ui/Button";
import { useCurrentCoach } from "@/lib/coach/session";
import {
  saveSessions,
  toMinutes,
  useCoachSessions,
  weekDays,
} from "@/lib/coach/schedule";
import { CoachSession, WeekDay } from "@/lib/coach/types";

export default function CoachSchedulePage() {
  const coach = useCurrentCoach();
  const saved = useCoachSessions(coach?.key);
  const [sessions, setSessions] = useState<CoachSession[]>(saved);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function change(next: CoachSession[]) {
    setSessions(next);
    setError("");
    setSuccess(false);
  }

  function addSession(day: WeekDay) {
    change([
      ...sessions,
      {
        id: Date.now(),
        title: "",
        day,
        startTime: "08:00 AM",
        endTime: "09:00 AM",
        swimmers: [],
      },
    ]);
  }

  function updateSession(
    id: number,
    field: "startTime" | "endTime",
    value: string
  ) {
    change(
      sessions.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  }

  function handleSave() {
    if (!coach) return;

    const result: CoachSession[] = [];

    for (const day of weekDays) {
      const daySessions = sessions
        .filter((s) => s.day === day)
        .sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));

      for (let i = 0; i < daySessions.length; i++) {
        const current = daySessions[i];
        const previous = daySessions[i - 1];

        if (toMinutes(current.endTime) <= toMinutes(current.startTime)) {
          setError(`${day}: end time must be after start time.`);
          return;
        }

        if (previous && toMinutes(current.startTime) < toMinutes(previous.endTime)) {
          setError(`${day}: two sessions overlap.`);
          return;
        }

        result.push({ ...current, title: `Session ${i + 1}` });
      }
    }

    saveSessions(coach.key, result);
    setSessions(result);
    setError("");
    setSuccess(true);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">My Weekly Table</h1>
        <p className="mt-2 text-sm text-gray-500">
          Choose session times for each day. Add more than one session when
          needed.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {weekDays.map((day) => {
          const daySessions = sessions.filter((s) => s.day === day);

          return (
            <section key={day} className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 font-bold text-primary">{day}</h2>

              <div className="space-y-4">
                {daySessions.map((session, index) => (
                  <div key={session.id} className="rounded-xl bg-gray-50 p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-700">
                        Session {index + 1}
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          change(sessions.filter((s) => s.id !== session.id))
                        }
                        className="text-xs text-red-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>

                    <div className="space-y-2">
                      <TimeInput
                        label="Start"
                        value={session.startTime}
                        onChange={(v) =>
                          updateSession(session.id, "startTime", v)
                        }
                      />
                      <TimeInput
                        label="End"
                        value={session.endTime}
                        onChange={(v) => updateSession(session.id, "endTime", v)}
                      />
                    </div>
                  </div>
                ))}

                {daySessions.length === 0 && (
                  <p className="rounded-xl border border-dashed border-gray-200 p-4 text-center text-sm text-gray-400">
                    No sessions scheduled.
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => addSession(day)}
                className="mt-4 w-full rounded-lg border border-dashed border-cyan-500 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-50"
              >
                + Add session
              </button>
            </section>
          );
        })}
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-sm text-danger">{error}</p>
      )}
      {success && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          Your schedule has been saved.
        </p>
      )}

      <Button onClick={handleSave}>Save Schedule</Button>
    </div>
  );
}
