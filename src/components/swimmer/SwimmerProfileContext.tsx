"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Subscription } from "./swimmerData";
import { CaptainNote, NOTES_EVENT, getNotesFor } from "./captainNotes";

export type { CaptainNote };
export type SwimmerProfile = { name: string; age: string; email: string; phone: string; level: string };
type Reply = "confirmed" | "declined";
type Attendance = "attended" | "absent";

export type MakeupRequest = {
  id: string;
  sessionId: string;
  missedDate: string;
  groupId: number;
  date: string;
  sentOn: string;
  status: "Pending" | "Accepted" | "Rejected";
};

type State = {
  profile: SwimmerProfile;
  subscription: Subscription | null;
  responses: Record<string, Reply>;
  attendance: Record<string, Attendance>;
  makeups: MakeupRequest[];
};

const initial: State = {
  profile: { name: "Swimmer", age: "", email: "", phone: "", level: "Beginner" },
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

export function SwimmerProfileProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [notes, setNotes] = useState<CaptainNote[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const sub = saved.subscription;
        if (sub && !sub.groupIds) {
          sub.groupIds = sub.groupId ? [sub.groupId] : [];
          delete sub.groupId;
        }
        setState({
          profile: { ...initial.profile, ...saved.profile },
          subscription: saved.subscription ?? null,
          responses: saved.responses ?? {},
          attendance: saved.attendance ?? {},
          makeups: saved.makeups ?? [],
        });
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state, ready]);

  // Notes the captain sent to this swimmer's name. Updates live when a new one arrives.
  const swimmerName = state.profile.name;
  useEffect(() => {
    if (!ready) return;
    const load = () => setNotes(getNotesFor(swimmerName));
    load();
    window.addEventListener(NOTES_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(NOTES_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, [ready, swimmerName]);

  const value: Ctx = {
    ...state,
    ready,
    notes,
    setProfile: (profile) => setState((s) => ({ ...s, profile })),
    // a new registration starts clean: no subscription, no replies
    registerSwimmer: (profile) => setState({ ...initial, profile }),
    setSubscription: (subscription) =>
      setState((s) => ({ ...s, subscription, responses: {}, attendance: {}, makeups: [] })),
    respond: (id, r) => setState((s) => ({ ...s, responses: { ...s.responses, [id]: r } })),
    clearResponse: (id) =>
      setState((s) => {
        const responses = { ...s.responses };
        delete responses[id];
        return { ...s, responses };
      }),
    addMakeup: (m) => setState((s) => ({ ...s, makeups: [m, ...s.makeups] })),
  };

  return <SwimmerCtx.Provider value={value}>{children}</SwimmerCtx.Provider>;
}

export function useSwimmerProfile() {
  const ctx = useContext(SwimmerCtx);
  if (!ctx) throw new Error("useSwimmerProfile must be used inside SwimmerProfileProvider");
  return ctx;
}