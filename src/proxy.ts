import { NextResponse, type NextRequest } from "next/server";

/**
 * Server-side route protection (Next.js 16 "proxy", formerly middleware).
 *
 * Redirects visitors without a role cookie to /login and keeps each role in
 * its own area. The cookie is set by the demo login and is not tamper-proof:
 * replace it with Supabase Auth session checks before going to production.
 */
const ROLE_COOKIE = "swimming-academy-role";

type Role = "admin" | "coach" | "swimmer";

const home: Record<Role, string> = {
  admin: "/",
  coach: "/coach",
  swimmer: "/swimmer",
};

const isRole = (value: string | undefined): value is Role =>
  value === "admin" || value === "coach" || value === "swimmer";

const inArea = (pathname: string, area: string) =>
  pathname === area || pathname.startsWith(`${area}/`);

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookie = request.cookies.get(ROLE_COOKIE)?.value;
  const role = isRole(cookie) ? cookie : null;

  if (!role) {
    if (pathname === "/login") return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (pathname === "/login") {
    return NextResponse.redirect(new URL(home[role], request.url));
  }

  // "/coaches" and "/swimmers" belong to the admin area, so match exact segments.
  const area: Role = inArea(pathname, "/coach")
    ? "coach"
    : inArea(pathname, "/swimmer")
      ? "swimmer"
      : "admin";

  if (area !== role) {
    return NextResponse.redirect(new URL(home[role], request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals and any file with an extension (images, fonts, ...).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
