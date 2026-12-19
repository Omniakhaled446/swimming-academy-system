"use client";

import { useMemo, useSyncExternalStore } from "react";
import { Answer } from "./attendance";
import { DatedSession, toMinutes } from "./sessions";

// Absence excuses, saved in the browser until the database is ready.
// The admin decides on each excuse: status "pending" -> "approved" | "rejected".
// The admin decides in the Attendance page (tab "Coach & swimmer replies"). The decision is
// brought back into this browser by lib/coach/sync.ts.

export type ExcuseStatus = "pending" | "approved" | "rejected";

export interface Excuse {
  reason: string;
  submittedAt: string; // ISO date-time
  status: ExcuseStatus;
}

// Rule: an absence is free only if an excuse was sent at least 24 hours before the
// session and the admin approved it. Otherwise this many hours are deducted.
export const EXCUSE_NOTICE_HOURS = 24;
export const PENALTY_HOURS = 2;

export const CHANGED = "coach-excuses-changed";
export const storageKey = (coachKey: string) => `coach-excuses:${coachKey}`;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useExcuses(coachKey: string | undefined) {
  const raw = useSyncExternalStore(
    subscribe,
    () => (coachKey ? localStorage.getItem(storageKey(coachKey)) : null),
    () => null
  );

  return useMemo(() => {
    try {
      return (raw ? JSON.parse(raw) : {}) as Record<string, Excuse>;
    } catch {
      return {};
    }
  }, [raw]);
}

export function submitExcuse(coachKey: string, sessionId: string, reason: string) {
  const key = storageKey(coachKey);
  const all = JSON.parse(localStorage.getItem(key) ?? "{}");
  all[sessionId] = { reason, submittedAt: new Date().toISOString(), status: "pending" };
  localStorage.setItem(key, JSON.stringify(all));
  window.dispatchEvent(new Event(CHANGED));
}

export function sessionStart(session: DatedSession) {
  const start = new Date(session.date);
  start.setHours(0, toMinutes(session.group.start), 0, 0);
  return start;
}

// Can an excuse still be sent for this session (24 hours or more before it starts)?
export function canSendExcuse(session: DatedSession, now = new Date()) {
  return sessionStart(session).getTime() - now.getTime() >= EXCUSE_NOTICE_HOURS * 3600 * 1000;
}

// Sessions the coach will not attend that cost him hours:
// no excuse, a rejected excuse, or an excuse sent too late.
// A pending excuse is not deducted until the admin decides.
export function deductedSessions(
  sessions: DatedSession[],
  answers: Record<string, Answer>,
  excuses: Record<string, Excuse>
) {
  return sessions.filter((s) => {
    if (answers[s.id] !== "no") return false;

    const excuse = excuses[s.id];
    if (!excuse) return true;
    if (excuse.status === "pending") return false;

    const onTime =
      sessionStart(s).getTime() - new Date(excuse.submittedAt).getTime() >=
      EXCUSE_NOTICE_HOURS * 3600 * 1000;
    return !(excuse.status === "approved" && onTime);
  });
}

export const deduction = (count: number, hourlyRate: number) =>
  count * PENALTY_HOURS * hourlyRate;
