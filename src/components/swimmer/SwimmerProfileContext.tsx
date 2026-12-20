"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, ReactNode } from "react";
import type { Subscription } from "./swimmerData";
import { CaptainNote, NOTES_EVENT, getNotesFor } from "./captainNotes";
import { clearSwimmerResponse, pushMissingSwimmerResponses, pushSwimmerResponse } from "@/lib/swimmer-sync";
import { getSupabase } from "@/lib/supabase/client";
import { useAuth } from "@/features/auth/session";

export type { CaptainNote };
export type MakeupRequestStatus = "pending" | "approved" | "rejected" | "cancelled";
export type SwimmerProfile = { name: string; dateOfBirth: string; email: string; phone: string; level: string };
type Reply = "confirmed" | "declined";
type Attendance = "attended" | "absent";

export type MakeupRequest = {
  id: string;
  sessionId: string;
  missedDate: string;
  groupId: number;
  date: string;
  sentOn: string;
  status: MakeupRequestStatus;
};

type State = {
  profile: SwimmerProfile;
  subscription: Subscription | null;
  responses: Record<string, Reply>;
  attendance: Record<string, Attendance>;
  makeups: MakeupRequest[];
  // groups + start date the swimmer picked when requesting; applied once the admin approves
  pendingRequest: { groupIds: number[]; firstSession: string } | null;
};

const initial: State = {
  profile: { name: "Swimmer", dateOfBirth: "", email: "", phone: "", level: "Beginner" },
  subscription: null,
  responses: {},
  attendance: {},
  makeups: [],
  pendingRequest: null,
};

type Ctx = State & {
  ready: boolean;
  notes: CaptainNote[];
  setProfile: (p: SwimmerProfile) => void;
  registerSwimmer: (p: SwimmerProfile) => void;
  setSubscription: (s: Subscription) => void;
  respond: (sessionId: string, r: Reply) => void;
  clearResponse: (sessionId: string) => void;
  addMakeup: (m: MakeupRequest) => void;
  savePendingRequest: (r: { groupIds: number[]; firstSession: string }) => void;
};

const SwimmerCtx = createContext<Ctx | null>(null);
const KEY = "swimmer-store-v1";
const OLD_STATUS: Record<string, MakeupRequestStatus> = { Pending: "pending", Accepted: "approved", Rejected: "rejected" };

const listeners = new Set<() => void>();
let fallback: string | undefined;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw(): string | null {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function parseState(raw: string | null | undefined): State {
  if (!raw) return initial;
  try {
    const saved = JSON.parse(raw);
    const sub = saved.subscription;
    if (sub && !sub.groupIds) {
      sub.groupIds = sub.groupId ? [sub.groupId] : [];
      delete sub.groupId;
    }
    if (saved.profile && "age" in saved.profile) delete saved.profile.age;
    return {
      profile: { ...initial.profile, ...saved.profile },
      subscription: saved.subscription ?? null,
      responses: saved.responses ?? {},
      attendance: saved.attendance ?? {},
      makeups: (saved.makeups ?? []).map((m: MakeupRequest) => ({ ...m, status: OLD_STATUS[m.status as string] ?? m.status })),
      pendingRequest: saved.pendingRequest ?? null,
    };
  } catch {
    return initial;
  }
}

function update(change: (s: State) => State) {
  const next = JSON.stringify(change(parseState(readRaw())));
  try {
    localStorage.setItem(KEY, next);
    fallback = undefined;
  } catch {
    fallback = next;
  }
  listeners.forEach((notify) => notify());
}

function subscribeNotes(onChange: () => void) {
  window.addEventListener(NOTES_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(NOTES_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function SwimmerProfileProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  // swimmers.id (not the auth user id) is what subscriptions.swimmer_id points to
  const linkedSwimmerId =
    auth.status === "authenticated" && auth.session.role === "swimmer"
      ? auth.session.linkedId
      : undefined;
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, readRaw, () => undefined);
  const ready = raw !== undefined;
  const state = useMemo(() => parseState(raw), [raw]);

  const swimmerName = state.profile.name;
  const rawNotes = useSyncExternalStore(
    subscribeNotes,
    () => JSON.stringify(getNotesFor(swimmerName)),
    () => "[]",
  );
  const notes = useMemo<CaptainNote[]>(() => JSON.parse(rawNotes), [rawNotes]);

  const hasResponses = Object.keys(state.responses).length > 0;
  useEffect(() => {
    if (ready && hasResponses) void pushMissingSwimmerResponses(state.responses);
  }, [ready, hasResponses, state.responses]);

  useEffect(() => {
    if (!ready || !linkedSwimmerId) return;
    let active = true;

    const syncSubscription = async () => {
      try {
        const { data: latestSub, error: subError } = await getSupabase()
          .from("subscriptions")
          .select("id, status, total_sessions, start_date, end_date")
          .eq("swimmer_id", linkedSwimmerId)
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (subError || !latestSub || !active) return;
        // pending / cancelled requests must not show up as a running subscription
        if (latestSub.status !== "active" || !latestSub.start_date) return;

        update((current) => {
          const prev = current.subscription;
          const pending = current.pendingRequest;
          const startDate = latestSub.start_date as string;
          const nextSub: Subscription = {
            packageSessions: latestSub.total_sessions ?? prev?.packageSessions ?? 4,
            // the groups she picked when requesting win over the old ones
            groupIds: pending?.groupIds ?? prev?.groupIds ?? [],
            // never start before the day the admin activated it, nor before the date she picked
            firstSession:
              pending && pending.firstSession > startDate ? pending.firstSession : startDate,
          };
          const changed =
            !!pending ||
            !prev ||
            prev.packageSessions !== nextSub.packageSessions ||
            prev.firstSession !== nextSub.firstSession;
          return changed ? { ...current, subscription: nextSub, pendingRequest: null } : current;
        });
      } catch {
        // Keep local snapshot if offline or unauthorized
      }
    };

    void syncSubscription();
    const onFocus = () => void syncSubscription();
    const onVisibility = () => {
      if (document.visibilityState === "visible") void syncSubscription();
    };
    const timer = window.setInterval(onFocus, 15_000);
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ready, linkedSwimmerId]);

  const value: Ctx = {
    ...state,
    ready,
    notes,
    setProfile: (profile) => update((s) => ({ ...s, profile })),
    registerSwimmer: (profile) => update(() => ({ ...initial, profile })),
    setSubscription: (subscription) =>
      update((s) => ({ ...s, subscription, responses: {}, attendance: {}, makeups: [] })),
    respond: (id, r) => {
      update((s) => ({ ...s, responses: { ...s.responses, [id]: r } }));
      void pushSwimmerResponse(id, r);
    },
    clearResponse: (id) => {
      update((s) => {
        const responses = { ...s.responses };
        delete responses[id];
        return { ...s, responses };
      });
      void clearSwimmerResponse(id);
    },
    addMakeup: (m) => update((s) => ({ ...s, makeups: [m, ...s.makeups] })),
    savePendingRequest: (pendingRequest) => update((s) => ({ ...s, pendingRequest })),
  };

  return <SwimmerCtx.Provider value={value}>{children}</SwimmerCtx.Provider>;
}

export function useSwimmerProfile() {
  const ctx = useContext(SwimmerCtx);
  if (!ctx) throw new Error("useSwimmerProfile must be used inside SwimmerProfileProvider");
  return ctx;
}
