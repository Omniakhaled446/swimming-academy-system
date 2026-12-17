"use client";

// Data that will come from the Admin / the database.
//
// TEMPORARY: until the database is connected, the admin side writes these two
// values in the browser (same place the swimmer portal keeps its data):
//   "academy-settings" -> { "hourlyRate": <number> }                 (academy_settings)
//   "coach-groups"     -> { "<coach key>": [1, 4, 9] }          (training_groups.coach_id)
// When the database is ready, replace only the two hooks below. The pages do not change.
// Note: Data model v2.1 pays coaches per completed session, not per hour.
// Confirm the final rule with the leader before the database version.

import { useMemo, useSyncExternalStore } from "react";
import { GROUPS, Group } from "@/components/swimmer/swimmerData";

const SETTINGS_KEY = "academy-settings";
const COACH_GROUPS_KEY = "coach-groups";

// No rate until the admin sets one (admin branch: settings.defaultHourlyRate).
const NO_RATE = 0;

// While the admin has not assigned groups to a coach, show every group so the
// portal is not empty. Set to false to show only the groups assigned to the coach.
const SHOW_ALL_UNTIL_ASSIGNED = true;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("academy-data-changed", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("academy-data-changed", onChange);
  };
}

const read = (key: string) => () => localStorage.getItem(key);
const server = () => null;

// Price of one hour in EGP, entered by the admin (academy_settings).
// After merging the admin branch: return useAcademy().settings.defaultHourlyRate.
export function useHourlyRate(): number {
  const raw = useSyncExternalStore(subscribe, read(SETTINGS_KEY), server);

  return useMemo(() => {
    try {
      const rate = raw ? JSON.parse(raw).hourlyRate : undefined;
      return typeof rate === "number" && rate > 0 ? rate : NO_RATE;
    } catch {
      return NO_RATE;
    }
  }, [raw]);
}

// Only the groups the admin assigned to this coach.
export function useMyGroups(coachKey: string | undefined): Group[] {
  const raw = useSyncExternalStore(subscribe, read(COACH_GROUPS_KEY), server);

  return useMemo(() => {
    if (!coachKey) return [];

    let assigned: number[] | undefined;
    try {
      assigned = raw ? JSON.parse(raw)[coachKey] : undefined;
    } catch {
      assigned = undefined;
    }

    if (!Array.isArray(assigned)) return SHOW_ALL_UNTIL_ASSIGNED ? GROUPS : [];
    return GROUPS.filter((group) => assigned.includes(group.id));
  }, [raw, coachKey]);
}
