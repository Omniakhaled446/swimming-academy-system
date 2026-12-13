
// The three levels available for swimmers
export type SwimmerLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced";

// Attendance status for each session
export type AttendanceStatus =
  | "Present"
  | "Absent";

// Days available in the weekly schedule
export type WeekDay =
  | "Saturday"
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday";

// Coach information
export interface Coach {
  id: number;
  name: string;
  email: string;
}

// Swimmer information
export interface Swimmer {
  id: number;
  name: string;
  level: SwimmerLevel;
}

// A training session
export interface CoachSession {
  id: number;
  title: string;
  day: WeekDay;
  startTime: string;
  endTime: string;
  swimmers: Swimmer[];
}

// Attendance record for one swimmer in one session
export interface AttendanceRecord {
  id: number;
  sessionId: number;
  swimmerId: number;
  date: string;
  status: AttendanceStatus;
}

// Schedule approval status
export type ScheduleStatus =
  | "Pending"
  | "Approved"
  | "Rejected";
