"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, ReactNode } from "react";
import type { Subscription } from "./swimmerData";
import { CaptainNote, NOTES_EVENT, getNotesFor } from "./captainNotes";
import { clearSwimmerResponse, pushMissingSwimmerResponses, pushSwimmerResponse } from "@/lib/swimmer-sync";

export type { CaptainNote };
// pending | approved | rejected | cancelled (defined here until it is added to the shared types)
export type MakeupRequestStatus = "pending" | "approved" | "rejected" | "cancelled";
// dateOfBirth is "YYYY-MM-DD" (Data-model.md: swimmers.date_of_birth). Age is calculated, never stored.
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
};

const initial: State = {
  profile: { name: "Swimmer", dateOfBirth: "", email: "", phone: "", level: "Beginner" },
  subscription: null,
  responses: {},
  attendance: {},
  makeups: [],
};

type Ctx = State & {
  ready: boolean;
  notes: CaptainNote[]; // sent by the captain to this swimmer's name
  setProfile: (p: SwimmerProfile) => void;
  registerSwimmer: (p: SwimmerProfile) => void;
  setSubscription: (s: Subscription) => void;
  respond: (sessionId: string, r: Reply) => void;
  clearResponse: (sessionId: string) => void;
  addMakeup: (m: MakeupRequest) => void;
};

const SwimmerCtx = createContext<Ctx | null>(null);
const KEY = "swimmer-store-v1";
const OLD_STATUS: Record<string, MakeupRequestStatus> = { Pending: "pending", Accepted: "approved", Rejected: "rejected" };

// ---- localStorage store ----

const listeners = new Set<() => void>();
// Used only when localStorage refuses a write (private mode, quota)
let fallback: string | undefined;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Returns the raw string so the snapshot stays the same until the data changes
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
    // migrate the old single groupId shape
    if (sub && !sub.groupIds) {
      sub.groupIds = sub.groupId ? [sub.groupId] : [];
      delete sub.groupId;
    }
    // migrate the old stored `age`: it can't be turned into a date of birth, so drop it
    if (saved.profile && "age" in saved.profile) delete saved.profile.age;
    return {
      profile: { ...initial.profile, ...saved.profile },
      subscription: saved.subscription ?? null,
      responses: saved.responses ?? {},
      attendance: saved.attendance ?? {},
      // migrate the old capitalised statuses to the ones in the data model
      makeups: (saved.makeups ?? []).map((m: MakeupRequest) => ({ ...m, status: OLD_STATUS[m.status as string] ?? m.status })),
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

// ---- captain notes ----

function subscribeNotes(onChange: () => void) {
  window.addEventListener(NOTES_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(NOTES_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function SwimmerProfileProvider({ children }: { children: ReactNode }) {
  // undefined = server render / hydration, before localStorage can be read
  const raw = useSyncExternalStore<string | null | undefined>(subscribe, readRaw, () => undefined);
  const ready = raw !== undefined;
  const state = useMemo(() => parseState(raw), [raw]);

  // Notes the captain sent to this swimmer's name. Updates live when a new one arrives.
  const swimmerName = state.profile.name;
  const rawNotes = useSyncExternalStore(
    subscribeNotes,
    () => JSON.stringify(getNotesFor(swimmerName)),
    () => "[]",
  );
  const notes = useMemo<CaptainNote[]>(() => JSON.parse(rawNotes), [rawNotes]);

  // Save the swimmer's answers for the Admin (also the ones made before this existed)
  const hasResponses = Object.keys(state.responses).length > 0;
  useEffect(() => {
    if (ready && hasResponses) void pushMissingSwimmerResponses(state.responses);
  }, [ready, hasResponses, state.responses]);

  const value: Ctx = {
    ...state,
    ready,
    notes,
    setProfile: (profile) => update((s) => ({ ...s, profile })),
    // a new registration starts clean: no subscription, no replies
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
  };

  return <SwimmerCtx.Provider value={value}>{children}</SwimmerCtx.Provider>;
}

export function useSwimmerProfile() {
  const ctx = useContext(SwimmerCtx);
  if (!ctx) throw new Error("useSwimmerProfile must be used inside SwimmerProfileProvider");
  return ctx;
}