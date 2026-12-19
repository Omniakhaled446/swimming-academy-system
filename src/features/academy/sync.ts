"use client";

/**
 * Keeps the in-memory academy store in step with Supabase.
 *
 *  - loadAcademy(): first load after the admin logs in.
 *  - sync(write):   runs a database write in the background; whatever the
 *                   outcome, the store is then reloaded from the database, so
 *                   a rejected change is rolled back on screen and a number
 *                   the database computed (ids, dates, statuses) shows up.
 */

import type { NotificationSettings, UserRole } from "@/types";
import { fetchAcademyState } from "./remote";
import { academyStore, emptyState, getSyncStatus, setSyncStatus } from "./store";

const NOTIFICATION_KEY = "academy-notification-settings";

export function readNotificationSettings(): NotificationSettings {
  try {
    const raw = localStorage.getItem(NOTIFICATION_KEY);
    if (raw) return { ...emptyState.notificationSettings, ...JSON.parse(raw) };
  } catch {
    /* ignore: fall back to defaults */
  }
  return emptyState.notificationSettings;
}

export function saveNotificationSettings(value: NotificationSettings) {
  try {
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

type AcademyUser = { id: string; email: string; role: UserRole };
let user: AcademyUser | null = null;
let running = false;
let again = false;

async function run() {
  if (!user) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    do {
      again = false;
      const current: AcademyUser | null = user;
      if (!current) break;
      const next = await fetchAcademyState(current, readNotificationSettings());
      if (user?.id === current.id) academyStore.setState(() => next);
    } while (again);
    setSyncStatus({ phase: "ready", error: getSyncStatus().error });
  } catch (error) {
    setSyncStatus({
      phase: "error",
      error: error instanceof Error ? error.message : String(error),
    });
  } finally {
    running = false;
  }
}

/** Call once the logged-in user is known (RLS decides what each role can read). */
export function loadAcademy(loggedIn: AcademyUser) {
  if (user?.id === loggedIn.id && getSyncStatus().phase !== "error") return;
  user = loggedIn;
  setSyncStatus({ phase: "loading", error: null });
  void run();
}

/** Re-read everything from the database. */
export function refreshAcademy() {
  void run();
}

/** Call on logout. */
export function clearAcademy() {
  user = null;
  academyStore.reset();
  setSyncStatus({ phase: "idle", error: null });
}

export function reportSyncError(message: string) {
  setSyncStatus({ phase: getSyncStatus().phase, error: message });
}

export function dismissSyncError() {
  setSyncStatus({ phase: getSyncStatus().phase, error: null });
}

/** Fire a write in the background, then reload from the database. */
export function sync(write: () => Promise<string | null>) {
  write()
    .then((error) => {
      if (error) reportSyncError(error);
    })
    .catch((error: unknown) => {
      reportSyncError(error instanceof Error ? error.message : String(error));
    })
    .finally(() => {
      refreshAcademy();
    });
}
