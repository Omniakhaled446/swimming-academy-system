export type ScheduleRequestStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface ScheduleRequest {
  id: number;
  coachName: string;
  requestType: "new" | "edit";
  submissionDate: string;
  requestedDays: string[];
  startTime: string;
  endTime: string;
  status: ScheduleRequestStatus;
  notes?: string;
}