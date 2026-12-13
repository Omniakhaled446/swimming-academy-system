
"use client";

import { useState } from "react";
import { mockSessions } from "@/lib/coach/mockData";
import { WeekDay } from "@/lib/coach/types";

const days: WeekDay[] = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

type Session = {
  id: number;
  title: string;
  startTime: string;
  endTime: string;
};

export default function CoachSchedulePage() {
  const [schedule, setSchedule] = useState<Record<string, Session[]>>(() => {
    const initial: Record<string, Session[]> = {};

    days.forEach((day) => {
      initial[day] = mockSessions
        .filter((session) => session.day === day)
        .map((session) => ({
          id: session.id,
          title: session.title,
          startTime: convertTo24Hour(session.startTime),
          endTime: convertTo24Hour(session.endTime),
        }));
    });

    return initial;
  });

  const [message, setMessage] = useState("");

  function addSession(day: WeekDay) {
    setSchedule((prev) => ({
      ...prev,
      [day]: [
        ...prev[day],
        {
          id: Date.now(),
          title: `Session ${prev[day].length + 1}`,
          startTime: "08:00",
          endTime: "09:00",
        },
      ],
    }));

    setMessage("");
  }

  function updateSession(
    day: WeekDay,
    id: number,
    field: "startTime" | "endTime",
    value: string
  ) {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day].map((session) =>
        session.id === id
          ? { ...session, [field]: value }
          : session
      ),
    }));

    setMessage("");
  }

  function removeSession(day: WeekDay, id: number) {
    setSchedule((prev) => ({
      ...prev,
      [day]: prev[day].filter((session) => session.id !== id),
    }));

    setMessage("");
  }

  function submitSchedule() {
    setMessage(
      "Your schedule has been submitted for Admin approval."
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">
          My Weekly Table
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Choose session times for each day. Add more than one session when needed.
        </p>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
        First schedule: submit for Admin approval before it becomes active.
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {days.map((day) => (
          <section
            key={day}
            className="rounded-2xl bg-white p-5 shadow-sm"
          >
            <h2 className="mb-4 font-bold text-primary">
              {day}
            </h2>

            <div className="space-y-4">
              {schedule[day].map((session) => (
                <div
                  key={session.id}
                  className="rounded-xl bg-gray-50 p-3"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-700">
                      {session.title}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeSession(day, session.id)}
                      className="text-xs text-red-500 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="text-xs text-gray-500">
                      Start time

                      <input
                        type="time"
                        value={session.startTime}
                        onChange={(e) =>
                          updateSession(
                            day,
                            session.id,
                            "startTime",
                            e.target.value
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm"
                      />
                    </label>

                    <label className="text-xs text-gray-500">
                      End time

                      <input
                        type="time"
                        value={session.endTime}
                        onChange={(e) =>
                          updateSession(
                            day,
                            session.id,
                            "endTime",
                            e.target.value
                          )
                        }
                        className="mt-1 w-full rounded-lg border border-gray-200 p-2 text-sm"
                      />
                    </label>
                  </div>
                </div>
              ))}

              {schedule[day].length === 0 && (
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
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">
          Changes to an approved schedule are sent to Admin as a pending request.
        </p>

        <button
          type="button"
          onClick={submitSchedule}
          className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white"
        >
          Submit Schedule
        </button>
      </div>

      {message && (
        <p className="rounded-xl bg-green-50 p-4 text-sm text-green-700">
          {message}
        </p>
      )}
    </div>
  );
}

function convertTo24Hour(time: string): string {
  if (!time.includes("AM") && !time.includes("PM")) {
    return time;
  }

  const parts = time.split(" ");
  const clock = parts[0];
  const period = parts[1];

  const timeParts = clock.split(":");

  let hours = Number(timeParts[0]);
  const minutes = Number(timeParts[1]);

  if (period === "PM" && hours !== 12) {
    hours += 12;
  }

  if (period === "AM" && hours === 12) {
    hours = 0;
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}