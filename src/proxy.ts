import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

type Role = "admin" | "coach" | "swimmer";

const home: Record<Role, string> = {
  admin: "/",
  coach: "/coach",
  swimmer: "/swimmer/dashboard",
};

const isRole = (value: unknown): value is Role =>
  value === "admin" || value === "coach" || value === "swimmer";

const inArea = (pathname: string, area: string) =>
  pathname === area || pathname.startsWith(`${area}/`);

const publicPaths = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing Supabase settings: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local, then restart the dev server."
    );
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
        Object.entries(headers ?? {}).forEach(([header, value]) =>
          response.headers.set(header, value)
        );
      },
    },
  });

  const redirectTo = (path: string) => {
    const redirect = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  let role: Role | null = null;
  if (userId) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", userId)
      .maybeSingle();
    if (profile?.is_active && isRole(profile.role)) role = profile.role;
  }

  if (!role) {
    if (publicPaths.includes(pathname)) return response;
    return redirectTo("/login");
  }

  if (publicPaths.includes(pathname)) return redirectTo(home[role]);

  const area: Role = inArea(pathname, "/coach")
    ? "coach"
    : inArea(pathname, "/swimmer")
      ? "swimmer"
      : "admin";

  if (area !== role) return redirectTo(home[role]);

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
