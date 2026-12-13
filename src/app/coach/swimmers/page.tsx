
"use client";

import { useState } from "react";
import { mockAttendance } from "@/lib/coach/mockData";
import { useCurrentCoach } from "@/lib/coach/session";
import { useCoachSessions } from "@/lib/coach/schedule";

type AttendanceStatus = "Present" | "Absent" | "Not recorded";

export default function CoachSwimmersPage() {
  const coach = useCurrentCoach();
  const sessions = useCoachSessions(coach?.key);
  const [selectedId, setSessionId] = useState<number | null>(null);

  const [attendance, setAttendance] = useState(mockAttendance);
  const [selectedSwimmer, setSelectedSwimmer] = useState<number | null>(null);

  const currentSession =
    sessions.find((s) => s.id === selectedId) ?? sessions[0];
  const sessionId = currentSession?.id ?? null;

  function updateAttendance(swimmerId: number, status: AttendanceStatus) {
  const date = "2026-12-12";

  if (!sessionId) return;

  setAttendance((prev) => {
    const existing = prev.find(
      (a) =>
        a.sessionId === sessionId &&
        a.swimmerId === swimmerId &&
        a.date === date
    );

    // لو اختار Not recorded نحذف سجل الحضور
    if (status === "Not recorded") {
      return prev.filter((a) => a.id !== existing?.id);
    }

    if (existing) {
      return prev.map((a) =>
        a.id === existing.id ? { ...a, status } : a
      );
    }

    return [
      ...prev,
      {
        id: Date.now(),
        sessionId,
        swimmerId,
        date,
        status,
      },
    ];
  });
}

  function getAttendance(swimmerId: number): AttendanceStatus {
    const record = attendance.find(
      (a) =>
        a.sessionId === sessionId &&
        a.swimmerId === swimmerId &&
        a.date === "2026-12-12"
    );

    return record?.status ?? "Not recorded";
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Swimmers & Attendance</h1>
        <p className="mt-2 text-sm text-gray-500">
          Manage swimmers and record session attendance.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-semibold text-gray-600">
          Select Session
        </label>

        <select
          value={sessionId ?? ""}
          onChange={(e) => setSessionId(Number(e.target.value))}
          className="w-full rounded-xl border border-gray-200 p-3 md:w-1/2"
        >
          {sessions.map((session) => (
            <option key={session.id} value={session.id}>
              {session.title} - {session.day}
            </option>
          ))}
        </select>

        {currentSession && (
          <p className="mt-3 text-sm text-gray-500">
            {currentSession.startTime} - {currentSession.endTime}
            {" | "}
            {currentSession.swimmers.length} enrolled swimmers
          </p>
        )}
      </div>

      {currentSession && (
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-primary">
              {currentSession.title} - Swimmers
            </h2>

            <button
              onClick={() =>
                alert("Group messaging will be connected later.")
              }
              className="rounded-xl bg-primary px-4 py-2 text-sm text-white"
            >
              Message the Group
            </button>
          </div>

          <div className="space-y-3">
            {currentSession.swimmers.map((swimmer) => (
              <div
                key={swimmer.id}
                className="grid gap-3 rounded-xl bg-gray-50 p-4 md:grid-cols-4 md:items-center"
              >
                <div>
                  <p className="font-semibold">{swimmer.name}</p>
                  <p className="text-xs text-gray-400">Swimmer</p>
                </div>

                <span className="text-sm text-gray-500">
                  {swimmer.level}
                </span>

                <select
                  value={getAttendance(swimmer.id)}
                  onChange={(e) =>
                    updateAttendance(
                      swimmer.id,
                      e.target.value as AttendanceStatus
                    )
                  }
                  className="rounded-lg border border-gray-200 bg-white p-2 text-sm"
                >
                  <option>Not recorded</option>
                  <option>Present</option>
                  <option>Absent</option>
                </select>

                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedSwimmer(swimmer.id)}
                    className="text-sm font-semibold text-primary"
                  >
                    View
                  </button>

                  <button
                    onClick={() =>
                      alert(`Message ${swimmer.name} - connect messaging later.`)
                    }
                    className="text-sm font-semibold text-cyan-700"
                  >
                    Message
                  </button>
                </div>

                {selectedSwimmer === swimmer.id && (
                  <div className="col-span-full rounded-xl bg-white p-4">
                    <p className="font-semibold">{swimmer.name}</p>
                    <p className="mt-1 text-sm text-gray-500">
                      Level: {swimmer.level}
                    </p>
                    <button
                      onClick={() => setSelectedSwimmer(null)}
                      className="mt-3 text-sm text-red-500"
                    >
                      Close
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
