"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { updateSessionName, useAuth } from "@/features/auth/session";
import { getSupabase } from "@/lib/supabase/client";

// Who the signed-in coach is comes from the unified auth (Supabase) session,
// the same one the admin and swimmer portals use. Nothing about the coach's
// identity is kept in the browser any more: no "coaches" / "currentCoach" in
// localStorage, no sign-in by name.
//
// - name and email: the auth session (profiles + auth user)
// - phone and birthday: the `coaches` row, read once per sign-in
// - saving: the update_my_coach_profile function (the coach can only read
//   their own row, not write it)

export interface CoachProfile {
  fullName: string;
  phone: string;
  birthday: string; // YYYY-MM-DD
}

export interface CurrentCoach extends CoachProfile {
  /** The auth user id. Stable and unique, so it is safe to key per-coach data by it. */
  key: string;
  /** The coaches table id used for swimmer assignments. */
  linkedId?: string;
  /** Login email from the auth account. It cannot be edited here. */
  email: string;
  /** True once the coach has filled in phone and birthday. */
  completed: boolean;
}

type Details = { userId: string; phone: string; birthday: string };

// ---- phone / birthday of the signed-in coach (a tiny cache shared by every page) ----

let details: Details | null = null;
let loadingFor: string | null = null;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function clearDetails() {
  if (details === null && loadingFor === null) return;
  details = null;
  loadingFor = null;
  emit();
}

async function loadDetails(userId: string) {
  if (loadingFor === userId || details?.userId === userId) return;
  loadingFor = userId;

  const { data } = await getSupabase()
    .from("coaches")
    .select("phone, date_of_birth")
    .eq("profile_id", userId)
    .maybeSingle();

  // the coach signed out, or someone else signed in, while this was loading
  if (loadingFor !== userId) return;

  details = {
    userId,
    phone: String(data?.phone ?? ""),
    birthday: String(data?.date_of_birth ?? ""),
  };
  emit();
}

// undefined = still loading, null = not signed in as a coach
export function useCurrentCoach(): CurrentCoach | null | undefined {
  const auth = useAuth();
  const loaded = useSyncExternalStore(
    subscribe,
    () => details,
    () => null
  );

  const session =
    auth.status === "authenticated" && auth.session.role === "coach" ? auth.session : null;
  const userId = session?.id ?? null;

  useEffect(() => {
    if (userId) void loadDetails(userId);
    else if (auth.status !== "loading") clearDetails();
  }, [userId, auth.status]);

  return useMemo(() => {
    if (auth.status === "loading") return undefined;
    if (!session) return null;
    if (loaded?.userId !== session.id) return undefined; // phone and birthday still loading

    return {
      key: session.id,
      linkedId: session.linkedId,
      fullName: session.name,
      email: session.email,
      phone: loaded.phone,
      birthday: loaded.birthday,
      completed: Boolean(loaded.phone && loaded.birthday),
    };
  }, [auth.status, session, loaded]);
}

export type SaveProfileResult = { ok: true } | { ok: false };

export async function saveCoachProfile(profile: CoachProfile): Promise<SaveProfileResult> {
  const { error } = await getSupabase().rpc("update_my_coach_profile", {
    p_full_name: profile.fullName,
    p_phone: profile.phone,
    p_date_of_birth: profile.birthday || null,
  });
  if (error) return { ok: false };

  if (details) {
    details = { ...details, phone: profile.phone, birthday: profile.birthday };
    emit();
  }
  await updateSessionName(profile.fullName); // refresh the name shown in the portal
  return { ok: true };
}
