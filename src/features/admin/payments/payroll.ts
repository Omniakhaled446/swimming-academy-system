export type ExcuseStatus = "pending" | "approved" | "rejected" | null;

export interface CoachAttendance {
  id: string;
  coach_profile_id: string;
  session_date: string;
  group_id: number;
  starts_at: string;
  answer: "yes" | "no";
  excuse_submitted_at: string | null;
  excuse_status: ExcuseStatus;
}

export interface PortalSession extends CoachAttendance {
  hours: number;
}

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

function excuseIsOnTime(row: CoachAttendance, noticeHours: number) {
  if (!row.excuse_submitted_at) return false;
  const notice = new Date(row.starts_at).getTime() - new Date(row.excuse_submitted_at).getTime();
  return notice >= noticeHours * 60 * 60 * 1000;
}

function wasDeducted(row: CoachAttendance, noticeHours: number) {
  if (row.answer !== "no" || row.excuse_status === "pending") return false;
  return !(row.excuse_status === "approved" && excuseIsOnTime(row, noticeHours));
}

export function calculateCoachPayroll(
  rows: CoachAttendance[],
  now: number,
  getSessionHours: (groupId: number) => number,
  penaltyHours: number,
  noticeHours: number
) {
  const completedRows = rows.filter((row) => new Date(row.starts_at).getTime() <= now);
  const attendedSessions = completedRows.filter((row) => row.answer === "yes");
  const attendedHours = round2(
    attendedSessions.reduce((sum, row) => sum + getSessionHours(row.group_id), 0)
  );
  const deductedHours = round2(completedRows.filter((row) => wasDeducted(row, noticeHours)).length * penaltyHours);

  return {
    attendedSessions,
    attendedHours,
    deductedHours,
    eligibleHours: round2(Math.max(0, attendedHours - deductedHours)),
  };
}
