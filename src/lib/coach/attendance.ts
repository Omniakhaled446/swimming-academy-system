"use client";

import { useMemo, useSyncExternalStore } from "react";

// The coach's own attendance, saved in the browser until the database is ready.

export type Answer = "yes" | "no";

export const CHANGED = "coach-attendance-changed";
export const storageKey = (coachKey: string) => `coach-attendance:${coachKey}`;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useAttendance(coachKey: string | undefined) {
  const raw = useSyncExternalStore(
    subscribe,
    () => (coachKey ? localStorage.getItem(storageKey(coachKey)) : null),
    () => null
  );

  return useMemo(
    () => (raw ? JSON.parse(raw) : {}) as Record<string, Answer>,
    [raw]
  );
}

export function setAttendance(
  coachKey: string,
  sessionId: string,
  answer: Answer
) {
  const key = storageKey(coachKey);
  const all = JSON.parse(localStorage.getItem(key) ?? "{}");
  all[sessionId] = answer;
  localStorage.setItem(key, JSON.stringify(all));
  window.dispatchEvent(new Event(CHANGED));
}
