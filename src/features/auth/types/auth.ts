import type { UserRole } from "@/types";

export type { UserRole };

/** Who is signed in (never contains a password). */
export interface AuthSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  linkedId?: string;
  loggedInAt: string;
}
