"use client";

// PROTOTYPE ONLY. Reads and edits the swimmer portal's localStorage store.
// Do not build on this: once the database is connected, the swimmer list comes
// from session_enrollments and a level change is an UPDATE on the swimmers table (level).
//
// Connects the Coach Portal to the Swimmer Portal (same browser only,
// until the database is connected). The swimmer portal saves its data in
// "swimmer-store-v1"; we read it here and only change the swimmer's level.

import { useMemo, useSyncExternalStore } from "react";

const STORE = "swimmer-store-v1";
const CHANGED = "swimmer-changed";

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export interface Swimmer {
  name: string;
  dateOfBirth: string; // YYYY-MM-DD; use calculateAge() from "@/lib/age" to show the age
  phone: string;
  level: string;
  groupIds: number[];
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useSwimmers(): Swimmer[] {
  const raw = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(STORE),
    () => null
  );

  return useMemo(() => {
    const store = raw ? JSON.parse(raw) : null;
    if (!store?.subscription) return [];

    return [
      {
        name: store.profile.name,
        dateOfBirth: store.profile.dateOfBirth ?? "",
        phone: store.profile.phone,
        level: store.profile.level || "Beginner",
        groupIds: store.subscription.groupIds,
      },
    ];
  }, [raw]);
}

export function setSwimmerLevel(level: string) {
  const raw = localStorage.getItem(STORE);
  if (!raw) return;

  const store = JSON.parse(raw);
  store.profile.level = level;
  localStorage.setItem(STORE, JSON.stringify(store));
  window.dispatchEvent(new Event(CHANGED));
}