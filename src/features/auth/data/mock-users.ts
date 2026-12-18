import type { AuthUser } from "../types/auth";

/** Demo accounts for development only. */
export const mockUsers: AuthUser[] = [
  {
    id: "user-admin",
    name: "Admin User",
    email: "admin@test.com",
    password: "123456",
    role: "admin",
  },
  {
    id: "user-coach",
    name: "Karim Nabil",
    email: "coach@test.com",
    password: "123456",
    role: "coach",
    linkedId: "coach-1",
  },
  {
    id: "user-swimmer",
    name: "Ahmed Mohamed",
    email: "swimmer@test.com",
    password: "123456",
    role: "swimmer",
    linkedId: "swimmer-1",
  },
];
