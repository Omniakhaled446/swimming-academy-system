import { describe, expect, it } from "vitest";
import { calculateCoachPayroll, type CoachAttendance } from "./payroll";

function attendance(overrides: Partial<CoachAttendance> = {}): CoachAttendance {
  return {
    id: "attendance-1",
    coach_profile_id: "coach-1",
    session_date: "2026-03-07",
    group_id: 1,
    starts_at: "2026-03-07T08:00:00+02:00",
    answer: "yes",
    excuse_submitted_at: null,
    excuse_status: null,
    ...overrides,
  };
}

const now = new Date("2026-03-10T12:00:00+02:00").getTime();

describe("calculateCoachPayroll", () => {
  it("counts completed attended sessions but excludes future sessions", () => {
    const result = calculateCoachPayroll([
      attendance(),
      attendance({
        id: "future",
        session_date: "2026-03-14",
        starts_at: "2026-03-14T08:00:00+02:00",
      }),
    ], now, () => 1, 2, 24);

    expect(result.attendedHours).toBe(1);
    expect(result.attendedSessions).toHaveLength(1);
    expect(result.eligibleHours).toBe(1);
  });

  it("deducts two hours for past absences unless an on-time excuse is approved", () => {
    const result = calculateCoachPayroll([
      attendance(),
      attendance({
        id: "no-excuse",
        answer: "no",
      }),
      attendance({
        id: "pending",
        answer: "no",
        excuse_submitted_at: "2026-03-06T08:00:00+02:00",
        excuse_status: "pending",
      }),
      attendance({
        id: "approved-on-time",
        answer: "no",
        excuse_submitted_at: "2026-03-05T08:00:00+02:00",
        excuse_status: "approved",
      }),
    ], now, () => 1, 2, 24);

    expect(result.attendedHours).toBe(1);
    expect(result.deductedHours).toBe(2);
    expect(result.eligibleHours).toBe(0);
  });
});
