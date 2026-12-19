"use client";

import { useSyncExternalStore } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/client";
import type { UserRole } from "@/types";

type AuthSession = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  linkedId?: string;
  loggedInAt: string;
};

export const roleHome: Record<UserRole, string> = {
  admin: "/",
  coach: "/coach",
  swimmer: "/swimmer/dashboard",
};

const isRole = (value: unknown): value is UserRole =>
  value === "admin" || value === "coach" || value === "swimmer";

export type AuthState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; session: AuthSession };

const LOADING: AuthState = { status: "loading" };
const ANONYMOUS: AuthState = { status: "anonymous" };

let state: AuthState = LOADING;
let started = false;
let loadToken = 0;
const listeners = new Set<() => void>();

const sameState = (a: AuthState, b: AuthState) =>
  a.status === b.status &&
  (a.status !== "authenticated" ||
    (b.status === "authenticated" &&
      a.session.id === b.session.id &&
      a.session.role === b.session.role &&
      a.session.name === b.session.name &&
      a.session.email === b.session.email &&
      a.session.linkedId === b.session.linkedId));

function setState(next: AuthState) {
  if (sameState(state, next)) return;
  state = next;
  listeners.forEach((listener) => listener());
}

async function buildSession(userId: string, email: string): Promise<AuthSession | null> {
  const supabase = getSupabase();

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active")
    .eq("id", userId)
    .maybeSingle();

  if (!profile || !profile.is_active || !isRole(profile.role)) return null;

  let linkedId: string | undefined;
  if (profile.role === "coach") {
    const { data } = await supabase
      .from("coaches")
      .select("id")
      .eq("profile_id", userId)
      .maybeSingle();
    linkedId = data?.id ?? undefined;
  } else if (profile.role === "swimmer") {
    const { data, error } = await supabase
      .from("swimmers")
      .select("id")
      .eq("profile_id", userId)
      .maybeSingle();
    if (error) throw error;
    if (data?.id) {
      linkedId = data.id;
    } else {
      const { data: createdId, error: createError } = await supabase.rpc(
        "register_my_swimmer",
        {
          p_full_name: String(profile.full_name ?? ""),
          p_date_of_birth: null,
          p_phone: null,
          p_level: null,
        }
      );
      if (createError) throw createError;
      if (typeof createdId !== "string") {
        throw new Error("Swimmer profile setup did not return an ID.");
      }
      linkedId = createdId;
    }
  }

  return {
    id: userId,
    name: String(profile.full_name ?? ""),
    email,
    role: profile.role,
    linkedId,
    loggedInAt: new Date().toISOString(),
  };
}

async function syncFrom(session: Session | null) {
  const token = ++loadToken;

  if (!session) {
    setState(ANONYMOUS);
    return;
  }

  let built: AuthSession | null;
  try {
    built = await buildSession(session.user.id, session.user.email ?? "");
  } catch (error) {
    console.error("Could not initialize the signed-in account", error);
    if (token === loadToken) {
      await getSupabase().auth.signOut({ scope: "local" });
      setState(ANONYMOUS);
    }
    return;
  }
  if (token !== loadToken) return;

  if (!built) {
    await getSupabase().auth.signOut({ scope: "local" });
    setState(ANONYMOUS);
    return;
  }
  setState({ status: "authenticated", session: built });
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  getSupabase().auth.onAuthStateChange((_event, session) => {
    setTimeout(() => void syncFrom(session), 0);
  });
}

function subscribe(listener: () => void) {
  start();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAuth(): AuthState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => LOADING
  );
}

export type LoginResult =
  | { ok: true; role: UserRole }
  | { ok: false; reason: "invalid" | "pending" | "unsupported" | "setup" };

export async function login(email: string, password: string): Promise<LoginResult> {
  const supabase = getSupabase();
  const cleanEmail = email.trim();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error || !data.user) return { ok: false, reason: "invalid" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", data.user.id)
    .maybeSingle();

  if (profile && !profile.is_active) {
    await supabase.auth.signOut({ scope: "local" });
    return { ok: false, reason: "pending" };
  }

  let built: AuthSession | null;
  try {
    built = await buildSession(data.user.id, data.user.email ?? cleanEmail);
  } catch (error) {
    console.error("Could not initialize the signed-in account", error);
    await supabase.auth.signOut({ scope: "local" });
    return { ok: false, reason: "setup" };
  }
  if (!built) {
    await supabase.auth.signOut({ scope: "local" });
    return { ok: false, reason: "unsupported" };
  }

  loadToken++;
  setState({ status: "authenticated", session: built });
  return { ok: true, role: built.role };
}

export type RegisterResult =
  | { ok: true }
  | { ok: false; message: string };

export async function registerSwimmer(
  fullName: string,
  email: string,
  password: string
): Promise<RegisterResult> {
  try {
    const supabase = getSupabase();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: fullName.trim() },
      },
    });

    if (error) return { ok: false, message: error.message };
    if (!data.user) {
      return { ok: false, message: "The account was not created. Please try again." };
    }

    await supabase.auth.signOut({ scope: "local" });
    return { ok: true };
  } catch (error) {
    console.error("Could not register swimmer", error);
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Could not register. Please try again.",
    };
  }
}

export async function logout() {
  await getSupabase().auth.signOut({ scope: "local" });
  loadToken++;
  setState(ANONYMOUS);
}

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; reason: "wrongCurrent" | "notFound" | "failed" };

export async function changePassword(
  _userId: string,
  currentPassword: string,
  nextPassword: string
): Promise<ChangePasswordResult> {
  if (state.status !== "authenticated") return { ok: false, reason: "notFound" };
  const supabase = getSupabase();

  const { error: wrong } = await supabase.auth.signInWithPassword({
    email: state.session.email,
    password: currentPassword,
  });
  if (wrong) return { ok: false, reason: "wrongCurrent" };

  const { error } = await supabase.auth.updateUser({ password: nextPassword });
  return error ? { ok: false, reason: "failed" } : { ok: true };
}

export async function updateSessionName(
  name: string,
  phone?: string
): Promise<{ ok: true } | { ok: false }> {
  if (state.status !== "authenticated") return { ok: false };
  const { id } = state.session;
  const cleanedPhone = phone?.trim() || null;
  const { error } = await getSupabase()
    .from("profiles")
    .update({
      full_name: name,
      phone: cleanedPhone,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { ok: false };

  setState({ status: "authenticated", session: { ...state.session, name } });
  return { ok: true };
}
