"use client";

/**
 * Demo authentication (browser only).
 *
 * - The session lives in localStorage and is what the UI reads.
 * - A small role cookie lets `src/proxy.ts` redirect on the server before a
 *   page renders. It can be forged from the browser, so this is NOT real
 *   security. Production must use Supabase Auth + Row Level Security
 *   (see docs/Data-model.md §5).
 */
import { useSyncExternalStore } from "react";
import { nowTimestamp } from "@/lib/dates";
import { sha256 } from "@/lib/sha256";
import type { UserRole } from "@/types";
import { mockUsers } from "./data/mock-users";
import type { AuthSession } from "./types/auth";

export const SESSION_KEY = "swimming-academy-user";
export const ROLE_COOKIE = "swimming-academy-role";
const PASSWORD_KEY = "swimming-academy-passwords";

export const roleHome: Record<UserRole, string> = {
  admin: "/",
  coach: "/coach",
  swimmer: "/swimmer",
};

const isRole = (value: unknown): value is UserRole =>
  value === "admin" || value === "coach" || value === "swimmer";

/* ---------- role cookie (read by proxy.ts) ---------- */

export function setRoleCookie(role: UserRole) {
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=${60 * 60 * 24 * 7}; SameSite=Lax`;
}

export function clearRoleCookie() {
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
}

/* ---------- session store ---------- */

export type AuthState =
  | { status: "loading" }
  | { status: "anonymous" }
  | { status: "authenticated"; session: AuthSession };

const LOADING: AuthState = { status: "loading" };
const ANONYMOUS: AuthState = { status: "anonymous" };

const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cachedState: AuthState = LOADING;

function parse(raw: string | null): AuthState {
  if (!raw) return ANONYMOUS;
  try {
    const value = JSON.parse(raw) as Partial<AuthSession>;
    if (
      typeof value.id === "string" &&
      typeof value.name === "string" &&
      typeof value.email === "string" &&
      isRole(value.role)
    ) {
      return {
        status: "authenticated",
        session: {
          id: value.id,
          name: value.name,
          email: value.email,
          role: value.role,
          linkedId: value.linkedId,
          loggedInAt: value.loggedInAt ?? "",
        },
      };
    }
  } catch {
    /* fall through */
  }
  return ANONYMOUS;
}

function getSnapshot(): AuthState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SESSION_KEY);
  } catch {
    /* storage blocked: treat as signed out */
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedState = parse(raw);
  }
  return cachedState;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const notify = () => listeners.forEach((listener) => listener());

export function useAuth(): AuthState {
  return useSyncExternalStore(subscribe, getSnapshot, () => LOADING);
}

/* ---------- password handling (demo) ---------- */

type PasswordMap = Record<string, string>;

function readPasswords(): PasswordMap {
  try {
    return JSON.parse(window.localStorage.getItem(PASSWORD_KEY) ?? "{}") as PasswordMap;
  } catch {
    return {};
  }
}

const hashPassword = (userId: string, password: string) =>
  sha256(`${userId}:${password}`);

function passwordMatches(userId: string, fallback: string, input: string): boolean {
  const stored = readPasswords()[userId];
  return stored ? stored === hashPassword(userId, input) : fallback === input;
}

/* ---------- actions ---------- */

export type LoginResult =
  | { ok: true; role: UserRole }
  | { ok: false };

export function login(email: string, password: string): LoginResult {
  const user = mockUsers.find(
    (item) =>
      item.email.toLowerCase() === email.trim().toLowerCase() &&
      passwordMatches(item.id, item.password, password)
  );
  if (!user) return { ok: false };

  const session: AuthSession = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    linkedId: user.linkedId,
    loggedInAt: nowTimestamp(),
  };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  setRoleCookie(user.role);
  notify();
  return { ok: true, role: user.role };
}

export function logout() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  clearRoleCookie();
  notify();
}

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; reason: "wrongCurrent" | "notFound" };

export function changePassword(
  userId: string,
  currentPassword: string,
  nextPassword: string
): ChangePasswordResult {
  const user = mockUsers.find((item) => item.id === userId);
  if (!user) return { ok: false, reason: "notFound" };
  if (!passwordMatches(user.id, user.password, currentPassword)) {
    return { ok: false, reason: "wrongCurrent" };
  }
  const passwords = readPasswords();
  passwords[user.id] = hashPassword(user.id, nextPassword);
  window.localStorage.setItem(PASSWORD_KEY, JSON.stringify(passwords));
  return { ok: true };
}

/** Keep the stored display name in step with profile edits. */
export function updateSessionName(name: string) {
  const state = getSnapshot();
  if (state.status !== "authenticated") return;
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({ ...state.session, name })
  );
  notify();
}
