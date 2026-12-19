import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Creates a swimmer account (login + swimmer record). Admin only.
// Every step is checked: if anything fails after the auth user exists, the
// partial rows are removed so the email can be used again (no half-created
// "pending swimmer" accounts).
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const fullName = String(body.fullName ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const dateOfBirth = String(body.dateOfBirth ?? "").trim();
    const level = String(body.level ?? "").trim();
    const coachName = String(body.coachName ?? "").trim();
    const coachPhone = String(body.coachPhone ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!fullName || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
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
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !anonKey || !serviceKey) {
      const missing = [
        !url && "NEXT_PUBLIC_SUPABASE_URL",
        !anonKey &&
          "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)",
        !serviceKey && "SUPABASE_SERVICE_ROLE_KEY",
      ].filter(Boolean);
      return NextResponse.json(
        {
          error: `Server is missing Supabase settings: ${missing.join(", ")}`,
        },
        { status: 500 }
      );
    }

    // Who is calling? Must be a signed-in, active admin.
    const cookieStore = await cookies();
    const supabaseAuth = createServerClient(url, anonKey, {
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
    if (callerProfile?.role !== "admin" || callerProfile?.is_active !== true) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    let primaryCoachId: string | null = null;
    if (coachName || coachPhone) {
      if (!coachName || !coachPhone) {
        return NextResponse.json(
          { error: "The selected coach could not be matched to an active coach account." },
          { status: 400 }
        );
      }

      const { data: matchingCoaches, error: coachLookupError } = await admin
        .from("coaches")
        .select("id")
        .eq("full_name", coachName)
        .eq("phone", coachPhone)
        .eq("is_active", true);
      if (coachLookupError) {
        return NextResponse.json(
          { error: `Could not look up the selected coach: ${coachLookupError.message}` },
          { status: 500 }
        );
      }
      if (matchingCoaches?.length !== 1) {
        return NextResponse.json(
          { error: "The selected coach must have exactly one active coach account." },
          { status: 400 }
        );
      }
      primaryCoachId = matchingCoaches[0].id;
    }

    // 1) Auth user. Note: the sign-up trigger will also create a profile here
    //    (role 'swimmer'); step 2 makes sure it is active.
    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone: phone || null },
    });
    if (createError || !created.user) {
      const message = createError?.message ?? "Failed to create user";
      const exists = /already (been )?registered|already exists/i.test(message);
      return NextResponse.json(
        {
          error: exists
            ? "This email already has an account. Delete it from Supabase Auth first, or use a different email."
            : message,
        },
        { status: exists ? 409 : 400 }
      );
    }
    const userId = created.user.id;

    const rollback = async () => {
      await admin.from("swimmers").delete().eq("profile_id", userId);
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);
    };

    // 2) Profile: must end as role 'swimmer' and ACTIVE (no admin approval step).
    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: userId,
        full_name: fullName,
        phone: phone || null,
        role: "swimmer",
        is_active: true,
      },
      { onConflict: "id" }
    );
    if (profileError) {
      await rollback();
      return NextResponse.json(
        { error: `Could not set up the swimmer profile: ${profileError.message}` },
        { status: 500 }
      );
    }

    // 3) Swimmer record linked to the profile (profile_id is unique).
    const { data: swimmer, error: swimmerError } = await admin
      .from("swimmers")
      .upsert(
        {
          profile_id: userId,
          full_name: fullName,
          phone: phone || null,
          date_of_birth: dateOfBirth || null,
          level: level || null,
          primary_coach_id: primaryCoachId,
          is_active: true,
        },
        { onConflict: "profile_id" }
      )
      .select("id")
      .single();
    if (swimmerError || !swimmer) {
      await rollback();
      return NextResponse.json(
        { error: `Could not create the swimmer record: ${swimmerError?.message ?? "unknown"}` },
        { status: 500 }
      );
    }

    const { error: requestError } = await admin
      .from("swimmer_registration_requests")
      .update({
        status: "approved",
        reviewed_by: user.id,
        reviewed_at: new Date().toISOString(),
        review_notes: "Created by Admin",
      })
      .eq("profile_id", userId)
      .eq("status", "pending");
    if (requestError) {
      await rollback();
      return NextResponse.json(
        { error: `Could not finalize the swimmer account: ${requestError.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true, id: swimmer.id, profileId: userId }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
