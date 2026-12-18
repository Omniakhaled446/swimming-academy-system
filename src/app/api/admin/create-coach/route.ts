import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const dateOfBirth = String(body.dateOfBirth ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!fullName || !phone || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Missing required fields or password too short" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const supabaseAuth = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: () => {},
        },
      }
    );

    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: callerProfile } = await adminClient
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    if (callerProfile?.role !== "admin" || callerProfile?.is_active === false) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: created, error: createError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          role: "coach",
          full_name: fullName,
          phone,
          date_of_birth: dateOfBirth || null,
        },
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Failed to create user" },
        { status: 400 }
      );
    }

    const coachId = created.user.id;

    await adminClient
      .from("profiles")
      .upsert(
        {
          id: coachId,
          full_name: fullName,
          phone,
          role: "coach",
          is_active: true,
        },
        { onConflict: "id" }
      );

    // لو عندك جدول coaches في Supabase ومربوط بـ profile_id، تقدري تعملي upsert هنا
    await adminClient
      .from("coaches")
      .upsert(
        {
          id: coachId,
          profile_id: coachId,
          full_name: fullName,
          phone,
          date_of_birth: dateOfBirth || null,
        },
        { onConflict: "id" }
      );

    return NextResponse.json({ ok: true, id: coachId }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
