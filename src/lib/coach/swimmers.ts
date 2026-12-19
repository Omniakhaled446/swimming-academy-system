"use client";

// Coach rosters combine swimmers explicitly assigned to the coach with swimmers
// enrolled in the coach's sessions. The latter keeps session-specific groups intact.

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { getSupabase } from "@/lib/supabase/client";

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

export interface EnrolledSwimmer extends Swimmer {
  id: string;
}

export interface CoachSwimmerGroup {
  id: string;
  label: string;
  timeRange: string;
  location: string;
  swimmers: EnrolledSwimmer[];
}

type CoachSwimmerState = {
  groups: CoachSwimmerGroup[];
  loading: boolean;
  error: boolean;
};

type SwimmerRelation = {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  phone: string | null;
  level: string | null;
};

type SessionRelation = {
  title: string | null;
  starts_at: string;
  ends_at: string;
  location: string | null;
};

type EnrollmentRow = {
  swimmer: SwimmerRelation | null;
  session: SessionRelation | null;
};

type RawEnrollmentRow = {
  swimmer: SwimmerRelation | SwimmerRelation[] | null;
  session: SessionRelation | SessionRelation[] | null;
};

type AssignedSwimmerRow = {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  phone: string | null;
  level: string | null;
};

function firstOrNull<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function sessionTime(value: string) {
  return new Date(value).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

export function useCoachSwimmers(coachKey: string | undefined) {
  const [state, setState] = useState<CoachSwimmerState>({
    groups: [],
    loading: true,
    error: false,
  });

  useEffect(() => {
    if (!coachKey) {
      setState({ groups: [], loading: false, error: false });
      return;
    }

    let active = true;
    const load = async () => {
      try {
        const supabase = getSupabase();
        const [{ data, error }, { data: assigned, error: assignedError }] = await Promise.all([
          supabase
            .from("session_enrollments")
            .select(`
              swimmer:swimmers!session_enrollments_swimmer_id_fkey(
                id, full_name, date_of_birth, phone, level
              ),
              session:training_sessions!session_enrollments_training_session_id_fkey(
                title, starts_at, ends_at, location
              )
            `)
            .neq("status", "cancelled"),
          supabase
            .from("swimmers")
            .select("id, full_name, date_of_birth, phone, level")
            .eq("primary_coach_id", coachKey)
            .eq("is_active", true),
        ]);
        if (error) throw error;
        if (assignedError) throw assignedError;

        const groups = new Map<string, CoachSwimmerGroup>();
        const rawRows = (data ?? []) as RawEnrollmentRow[];
        const rows: EnrollmentRow[] = rawRows.map((row) => ({
          swimmer: firstOrNull(row.swimmer),
          session: firstOrNull(row.session),
        }));

        for (const row of rows) {
          if (!row.swimmer || !row.session) continue;

          const start = sessionTime(row.session.starts_at);
          const end = sessionTime(row.session.ends_at);
          const location = row.session.location ?? "";
          const label = row.session.title?.trim() || location || `${start} - ${end}`;
          const id = `${label}|${location}|${start}|${end}`;
          let group = groups.get(id);
          if (!group) {
            group = { id, label, timeRange: `${start} - ${end}`, location, swimmers: [] };
            groups.set(id, group);
          }

          if (group.swimmers.some((swimmer) => swimmer.id === row.swimmer?.id)) continue;
          group.swimmers.push({
            id: row.swimmer.id,
            name: row.swimmer.full_name,
            dateOfBirth: row.swimmer.date_of_birth ?? "",
            phone: row.swimmer.phone ?? "",
            level: row.swimmer.level ?? "Beginner",
            groupIds: [],
          });
        }

        const enrolledIds = new Set(
          [...groups.values()].flatMap((group) => group.swimmers.map((swimmer) => swimmer.id))
        );
        const assignedSwimmers = (assigned ?? []) as AssignedSwimmerRow[];
        const notYetInASession = assignedSwimmers.filter((swimmer) => !enrolledIds.has(swimmer.id));
        if (notYetInASession.length > 0) {
          groups.set(`assigned-${coachKey}`, {
            id: `assigned-${coachKey}`,
            label: "",
            timeRange: "",
            location: "",
            swimmers: notYetInASession.map((swimmer) => ({
              id: swimmer.id,
              name: swimmer.full_name,
              dateOfBirth: swimmer.date_of_birth ?? "",
              phone: swimmer.phone ?? "",
              level: swimmer.level ?? "Beginner",
              groupIds: [],
            })),
          });
        }

        if (active) {
          setState({
            groups: [...groups.values()].sort((a, b) => a.label.localeCompare(b.label)),
            loading: false,
            error: false,
          });
        }
      } catch (error) {
        console.error("Could not load coach swimmers", error);
        if (active) setState({ groups: [], loading: false, error: true });
      }
    };

    setState((current) => ({ ...current, loading: true, error: false }));
    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [coachKey]);

  return state;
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
