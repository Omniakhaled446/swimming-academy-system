"use client";

import { useMemo, useSyncExternalStore } from "react";
import { mockSessions } from "./mockData";
import { CoachSession, WeekDay } from "./types";

// Each coach's schedule is saved in the browser until the database is connected.

export const weekDays: WeekDay[] = [
  "Saturday",
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
];

const CHANGED = "schedule-changed";
const storageKey = (coachKey: string) => `schedule:${coachKey}`;

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useCoachSessions(coachKey: string | undefined): CoachSession[] {
  const saved = useSyncExternalStore(
    subscribe,
    () => (coachKey ? localStorage.getItem(storageKey(coachKey)) : null),
    () => null
  );

  return useMemo(
    () => (saved ? (JSON.parse(saved) as CoachSession[]) : mockSessions),
    [saved]
  );
}

export function saveSessions(coachKey: string, sessions: CoachSession[]) {
  localStorage.setItem(storageKey(coachKey), JSON.stringify(sessions));
  window.dispatchEvent(new Event(CHANGED));
}

// "04:30 PM" -> minutes since midnight
export function toMinutes(time: string): number {
  const [clock, period] = time.split(" ");
  const [hours, minutes] = clock.split(":").map(Number);
  return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes;
}
