"use client";

import { getSupabase } from "@/lib/supabase/client";
import { parseSessionKey, reportOnce } from "@/lib/session-key";

// The swimmer's "I'm coming" / "I can't come" answers are still kept in the browser
// (that is what the swimmer screens read). These functions also save them to the
// database so the Admin can see them.

type Reply = "confirmed" | "declined";

export async function pushSwimmerResponse(sessionId: string, response: Reply) {
  const info = parseSessionKey(sessionId);
  if (!info) return;
  try {
    const { error } = await getSupabase().rpc("swimmer_set_response", {
      p_session_key: sessionId,
      p_session_date: info.date,
      p_group_id: info.groupId,
      p_starts_at: info.startsAt,
      p_response: response,
    });
    if (error) throw error;
  } catch (error) {
    reportOnce("Could not save the swimmer response", error);
  }
}

export async function clearSwimmerResponse(sessionId: string) {
  try {
    const { error } = await getSupabase().rpc("swimmer_clear_response", {
      p_session_key: sessionId,
    });
    if (error) throw error;
  } catch (error) {
    reportOnce("Could not clear the swimmer response", error);
  }
}

// Answers saved on this device before the database existed (or while a request failed).
export async function pushMissingSwimmerResponses(responses: Record<string, Reply>) {
  const entries = Object.entries(responses);
  if (entries.length === 0) return;

  try {
    const { data, error } = await getSupabase()
      .from("swimmer_session_responses")
      .select("session_key, response");
    if (error) throw error;

    const saved = new Map((data ?? []).map((row) => [row.session_key as string, row.response as string]));
    await Promise.all(
      entries
        .filter(([id, response]) => saved.get(id) !== response)
        .map(([id, response]) => pushSwimmerResponse(id, response))
    );
  } catch (error) {
    reportOnce("Could not sync the swimmer responses", error);
  }
}
