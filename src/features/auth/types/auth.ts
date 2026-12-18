import type { UserRole } from "@/types";

export type { UserRole };

/** Demo account. Production auth is handled by Supabase Auth (no passwords here). */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  /** Coach / swimmer record the account belongs to. */
  linkedId?: string;
}

/** What is kept in the browser after sign-in (never the password). */
export interface AuthSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  linkedId?: string;
  loggedInAt: string;
}
