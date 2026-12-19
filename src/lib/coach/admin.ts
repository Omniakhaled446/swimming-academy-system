"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { GROUPS, Group } from "@/components/swimmer/swimmerData";
import { getSupabase } from "@/lib/supabase/client";

const COACH_GROUPS_KEY = "coach-groups";

const NO_RATE = 0;
const RATE_REFRESH_MS = 15_000;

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

export function useHourlyRate(): number {
  const [rate, setRate] = useState(NO_RATE);

  useEffect(() => {
    let active = true;

    const loadRate = async () => {
      try {
        const { data, error } = await getSupabase().rpc("get_my_coach_hourly_rate");
        if (error) throw error;
        const nextRate = data == null ? NO_RATE : Number(data);
        if (!Number.isFinite(nextRate) || nextRate < 0) {
          throw new Error("Supabase returned an invalid coach hourly rate");
        }
        if (active) setRate(nextRate);
      } catch (error) {
        console.error("Could not load coach hourly rate", error);
      }
    };

    void loadRate();
    const timer = window.setInterval(() => void loadRate(), RATE_REFRESH_MS);
    window.addEventListener("focus", loadRate);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadRate);
    };
  }, []);

  return rate;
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
