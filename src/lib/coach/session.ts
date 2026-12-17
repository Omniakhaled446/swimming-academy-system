"use client";

import { useSyncExternalStore } from "react";

// TEMPORARY: coaches are created in the browser from a name alone (no password
// check). Replace with real sign-in and coach accounts created by the admin
// when the database and auth are connected.
// Temporary storage in the browser until the database is connected.
// Passwords are never saved.

export interface CoachProfile {
  fullName: string;
  email: string;
  phone: string;
  birthday: string;
}

export interface StoredCoach extends CoachProfile {
  key: string;
  completed: boolean;
}

const COACHES = "coaches";
const CURRENT = "currentCoach";
const CHANGED = "coach-changed";

function readCoaches(): Record<string, StoredCoach> {
  try {
    return JSON.parse(localStorage.getItem(COACHES) ?? "{}");
  } catch {
    return {};
  }
}

function writeCoach(coach: StoredCoach) {
  const coaches = readCoaches();
  coaches[coach.key] = coach;
  localStorage.setItem(COACHES, JSON.stringify(coaches));
}

export function loginCoach(name: string): StoredCoach {
  const key = name.toLowerCase();
  const coach = readCoaches()[key] ?? {
    key,
    fullName: name,
    email: "",
    phone: "",
    birthday: "",
    completed: false,
  };

  writeCoach(coach);
  localStorage.setItem(CURRENT, key);
  window.dispatchEvent(new Event(CHANGED));
  return coach;
}

export function saveProfile(key: string, profile: CoachProfile) {
  writeCoach({ ...profile, key, completed: true });
  window.dispatchEvent(new Event(CHANGED));
}

export function logoutCoach() {
  localStorage.removeItem(CURRENT);
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getSnapshot() {
  const key = localStorage.getItem(CURRENT);
  const coach = key ? readCoaches()[key] : undefined;
  return coach ? JSON.stringify(coach) : "";
}

// undefined = still loading, null = not logged in
export function useCurrentCoach(): StoredCoach | null | undefined {
  const snapshot = useSyncExternalStore<string | undefined>(
    subscribe,
    getSnapshot,
    () => undefined
  );

  if (snapshot === undefined) return undefined;
  return snapshot ? (JSON.parse(snapshot) as StoredCoach) : null;
}
