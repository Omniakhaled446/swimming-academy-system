import { Group, toISO } from "@/components/swimmer/swimmerData";
import { HOURLY_RATE, myGroups } from "./admin";

export interface DatedSession {
  id: string; // "2026-12-19-1"
  date: Date;
  group: Group;
}

// All my sessions in the month of the given date
export function monthSessions(today: Date): DatedSession[] {
  const result: DatedSession[] = [];
  const date = new Date(today.getFullYear(), today.getMonth(), 1);

  while (date.getMonth() === today.getMonth()) {
    for (const group of myGroups) {
      if (group.weekday === date.getDay()) {
        result.push({
          id: `${toISO(date)}-${group.id}`,
          date: new Date(date),
          group,
        });
      }
    }
    date.setDate(date.getDate() + 1);
  }

  return result;
}

// "04:30 PM" -> minutes since midnight
function toMinutes(time: string) {
  const [clock, period] = time.split(" ");
  const [hours, minutes] = clock.split(":").map(Number);
  return ((hours % 12) + (period === "PM" ? 12 : 0)) * 60 + minutes;
}

export function totalHours(sessions: DatedSession[]) {
  return sessions.reduce(
    (sum, s) =>
      sum + (toMinutes(s.group.end) - toMinutes(s.group.start)) / 60,
    0
  );
}

export const pay = (sessions: DatedSession[]) =>
  Math.round(totalHours(sessions) * HOURLY_RATE);
