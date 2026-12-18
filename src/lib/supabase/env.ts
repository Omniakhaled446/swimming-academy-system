/**
 * Public Supabase settings (safe for the browser: they only identify the
 * project; Row Level Security is what protects the data).
 *
 * NEVER put the `service_role` key here or in any NEXT_PUBLIC_ variable.
 */
// Each NEXT_PUBLIC_ variable must be written out in full so Next.js can inline it.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function requireSupabaseEnv(): { url: string; key: string } {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "Missing Supabase settings. Copy .env.example to .env.local, fill in " +
        "NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, " +
        "then restart `npm run dev`."
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_KEY };
}
