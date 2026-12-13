
import {
  Coach,
  CoachSession,
  AttendanceRecord,
} from "./types";

// Temporary coach data
export const mockCoach: Coach = {
  id: 1,
  name: "Ahmed Mohamed",
  email: "coach@example.com",
};

// Temporary swimmers
const swimmers = {
  ahmed: {
    id: 1,
    name: "Omar Hassan",
    level: "Beginner",
  },
  sara: {
    id: 2,
    name: "Sara Ali",
    level: "Intermediate",
  },
  youssef: {
    id: 3,
    name: "Youssef Mahmoud",
    level: "Advanced",
  },
  mariam: {
    id: 4,
    name: "Mariam Adel",
    level: "Beginner",
  },
};

// Weekly training sessions
export const mockSessions: CoachSession[] = [
  {
    id: 1,
    title: "Session One",
    day: "Saturday",
    startTime: "09:00 AM",
    endTime: "10:00 AM",
    swimmers: [
      { ...swimmers.ahmed, level: "Beginner" },
      { ...swimmers.mariam, level: "Beginner" },
    ],
  },
  {
    id: 2,
    title: "Session Two",
    day: "Saturday",
    startTime: "11:00 AM",
    endTime: "12:00 PM",
    swimmers: [
      { ...swimmers.sara, level: "Intermediate" },
      { ...swimmers.youssef, level: "Advanced" },
    ],
  },
  {
    id: 3,
    title: "Session One",
    day: "Sunday",
    startTime: "10:00 AM",
    endTime: "11:00 AM",
    swimmers: [
      { ...swimmers.ahmed, level: "Beginner" },
      { ...swimmers.sara, level: "Intermediate" },
    ],
  },
  {
    id: 4,
    title: "Session One",
    day: "Monday",
    startTime: "04:00 PM",
    endTime: "05:00 PM",
    swimmers: [
      { ...swimmers.youssef, level: "Advanced" },
      { ...swimmers.mariam, level: "Beginner" },
    ],
  },
];

// Attendance records
export const mockAttendance: AttendanceRecord[] = [
  {
    id: 1,
    sessionId: 1,
    swimmerId: 1,
    date: "2026-12-05",
    status: "Present",
  },
  {
    id: 2,
    sessionId: 1,
    swimmerId: 4,
    date: "2026-12-05",
    status: "Absent",
  },
  {
    id: 3,
    sessionId: 2,
    swimmerId: 2,
    date: "2026-12-05",
    status: "Present",
  },
  {
    id: 4,
    sessionId: 2,
    swimmerId: 3,
    date: "2026-12-05",
    status: "Present",
  },
];
