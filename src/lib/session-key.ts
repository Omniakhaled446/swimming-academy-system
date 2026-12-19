import { GROUPS } from "@/components/swimmer/swimmerData";
import { toMinutes } from "@/lib/coach/sessions";

// The portals identify a session as "2026-12-19-3": the date, then the weekly slot (group) id.
// This turns that id into what the database needs.
export function parseSessionKey(sessionId: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})-(\d+)$/.exec(sessionId);
  if (!match) return null;

  const group = GROUPS.find((g) => g.id === Number(match[4]));
  if (!group) return null;

  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  // local time, the same way the coach portal works out when a session starts
  const startsAt = new Date(year, month - 1, day, 0, toMinutes(group.start), 0, 0);

  return {
    date: `${match[1]}-${match[2]}-${match[3]}`,
    groupId: group.id,
    startsAt: startsAt.toISOString(),
  };
}

// A failing sync (for example the database migration is not applied yet) must not
// flood the console every few seconds: report each problem once.
const reported = new Set<string>();
export function reportOnce(message: string, error: unknown) {
  if (reported.has(message)) return;
  reported.add(message);
  console.error(message, error);
}
