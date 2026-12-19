import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const dateOfBirth = String(body.dateOfBirth ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!fullName || !phone || !email) {
      return NextResponse.json(
        { error: "Name, phone and email are required" },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publicKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !publicKey || !serviceKey) {
      const missing = [
        !url && "NEXT_PUBLIC_SUPABASE_URL",
        !publicKey &&
          "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)",
        !serviceKey && "SUPABASE_SERVICE_ROLE_KEY",
      ].filter(Boolean);
      return NextResponse.json(
        { error: `Server is missing Supabase settings: ${missing.join(", ")}` },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    const supabaseAuth = createServerClient(url, publicKey, {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    });
    const {
      data: { user },
      error: authError,
    } = await supabaseAuth.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const admin = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: callerProfile } = await admin
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .maybeSingle();
    if (callerProfile?.role !== "admin" || callerProfile.is_active !== true) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, phone },
      });
    if (createError || !created.user) {
      const message = createError?.message ?? "Failed to create user";
      const exists = /already (been )?registered|already exists/i.test(message);
      return NextResponse.json(
        {
          error: exists
            ? "This email already has an account. Use a different email."
            : message,
        },
        { status: exists ? 409 : 400 }
      );
    }

    const userId = created.user.id;
    const rollback = async () => {
      await admin.from("coaches").delete().eq("profile_id", userId);
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
    };

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        full_name: fullName,
        phone,
        role: "coach",
        is_active: true,
      },
      { onConflict: "id" }
    );
    if (profileError) {
      await rollback();
      return NextResponse.json(
        { error: `Could not set up the coach profile: ${profileError.message}` },
        { status: 500 }
      );
    }

    const { data: coach, error: coachError } = await admin
      .from("coaches")
      .upsert(
        {
          profile_id: userId,
          full_name: fullName,
          phone,
          date_of_birth: dateOfBirth || null,
          is_active: true,
        },
        { onConflict: "profile_id" }
      )
      .select("id")
      .single();
    if (coachError || !coach) {
      await rollback();
      return NextResponse.json(
        { error: `Could not create the coach record: ${coachError?.message ?? "unknown"}` },
        { status: 500 }
      );
    }

    const { error: registrationError } = await admin
      .from("swimmer_registration_requests")
      .delete()
      .eq("profile_id", userId);
    if (registrationError) {
      await rollback();
      return NextResponse.json(
        { error: `Could not finalize the coach account: ${registrationError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ok: true, id: coach.id, profileId: userId },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
