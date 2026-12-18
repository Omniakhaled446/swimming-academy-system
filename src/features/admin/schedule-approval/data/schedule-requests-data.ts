import type { ScheduleRequest } from "../types/schedule-request";

export const scheduleRequests: ScheduleRequest[] = [
  {
    id: 1,
    coachName: "Ahmed Mohamed",
    requestType: "new",
    submissionDate: "2026-12-12",
    requestedDays: ["Sunday", "Tuesday", "Thursday"],
    startTime: "10:00 AM",
    endTime: "02:00 PM",
    status: "pending",
    notes: "Request for a new weekly schedule.",
  },
  {
    id: 2,
    coachName: "Sara Ali",
    requestType: "edit",
    submissionDate: "2026-12-13",
    requestedDays: ["Saturday", "Monday", "Wednesday"],
    startTime: "03:00 PM",
    endTime: "07:00 PM",
    status: "pending",
    notes: "Requested to change working hours.",
  },
  {
    id: 3,
    coachName: "Omar Hassan",
    requestType: "edit",
    submissionDate: "2026-12-10",
    requestedDays: ["Sunday", "Wednesday"],
    startTime: "09:00 AM",
    endTime: "01:00 PM",
    status: "approved",
  },
];