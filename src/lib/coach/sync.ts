"use client";

import { useEffect } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { parseSessionKey, reportOnce } from "@/lib/session-key";
import { CHANGED as ANSWERS_CHANGED, storageKey as answersKey, type Answer } from "./attendance";
import { CHANGED as EXCUSES_CHANGED, storageKey as excusesKey, type Excuse } from "./excuses";

// The coach's answers and excuses are still kept in the browser (that is what the
// portal screens read). This file also saves them to the database so the Admin can
// see them, and brings the Admin's decision on an excuse back to the coach.

const REFRESH_MS = 15_000;

export async function pushCoachAnswer(sessionId: string, answer: Answer) {
  const info = parseSessionKey(sessionId);
  if (!info) return;
  try {
    const { error } = await getSupabase().rpc("coach_set_attendance", {
      p_session_key: sessionId,
      p_session_date: info.date,
      p_group_id: info.groupId,
      p_starts_at: info.startsAt,
      p_answer: answer,
    });
    if (error) throw error;
  } catch (error) {
    reportOnce("Could not save the coach attendance", error);
  }
}

export async function pushCoachExcuse(sessionId: string, reason: string) {
  const info = parseSessionKey(sessionId);
  if (!info) return;
  try {
    const { error } = await getSupabase().rpc("coach_submit_excuse", {
      p_session_key: sessionId,
      p_session_date: info.date,
      p_group_id: info.groupId,
      p_starts_at: info.startsAt,
      p_reason: reason,
    });
    if (error) throw error;
  } catch (error) {
    reportOnce("Could not save the coach excuse", error);
  }
}

type Row = {
  session_key: string;
  answer: Answer;
  excuse_reason: string | null;
  excuse_submitted_at: string | null;
  excuse_status: Excuse["status"] | null;
};

function readMap<T>(key: string): Record<string, T> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") as Record<string, T>;
  } catch {
    return {};
  }
}

async function reconcile(coachKey: string) {
  const { data, error } = await getSupabase()
    .from("coach_session_attendance")
    .select("session_key, answer, excuse_reason, excuse_submitted_at, excuse_status")
    .eq("coach_profile_id", coachKey);
  if (error) throw error;

  const server = new Map((data as Row[]).map((row) => [row.session_key, row]));
  const answers = readMap<Answer>(answersKey(coachKey));
  const excuses = readMap<Excuse>(excusesKey(coachKey));

  // 1) this device -> database: anything the database does not have yet
  //    (answers saved before the database existed, or a request that failed)
  const pushes: Promise<void>[] = [];
  for (const [id, answer] of Object.entries(answers)) {
    if (server.get(id)?.answer !== answer) pushes.push(pushCoachAnswer(id, answer));
  }
  for (const [id, excuse] of Object.entries(excuses)) {
    if (answers[id] === "no" && !server.get(id)?.excuse_status) {
      pushes.push(pushCoachExcuse(id, excuse.reason));
    }
  }
  await Promise.all(pushes);

  // 2) database -> this device: the Admin's decision, and answers from another device
  let answersChanged = false;
  let excusesChanged = false;
  for (const [id, row] of server) {
    if (!answers[id]) {
      answers[id] = row.answer;
      answersChanged = true;
    }
    if (row.excuse_status && row.excuse_reason && row.excuse_submitted_at) {
      const next: Excuse = {
        reason: row.excuse_reason,
        submittedAt: row.excuse_submitted_at,
        status: row.excuse_status,
      };
      if (JSON.stringify(excuses[id]) !== JSON.stringify(next)) {
        excuses[id] = next;
        excusesChanged = true;
      }
    }
  }

  if (answersChanged) {
    localStorage.setItem(answersKey(coachKey), JSON.stringify(answers));
    window.dispatchEvent(new Event(ANSWERS_CHANGED));
  }
  if (excusesChanged) {
    localStorage.setItem(excusesKey(coachKey), JSON.stringify(excuses));
    window.dispatchEvent(new Event(EXCUSES_CHANGED));
  }
}

// Mounted once in the coach layout.
export function useCoachSync(coachKey: string | undefined) {
  useEffect(() => {
    if (!coachKey) return;

    let running = false;
    const run = async () => {
      if (running) return;
      running = true;
      try {
        await reconcile(coachKey);
      } catch (error) {
        reportOnce("Could not sync the coach attendance", error);
      } finally {
        running = false;
      }
    };

    void run();
    const timer = window.setInterval(() => void run(), REFRESH_MS);
    window.addEventListener("focus", run);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", run);
    };
  }, [coachKey]);
}
