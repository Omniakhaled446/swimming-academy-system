export interface AcademySettings {
  academyName: string;
  email: string;
  phone: string;
  address: string;
  hourlyRate: number;
  language: "English" | "Arabic";
  expiryReminders: boolean;
  newComplaintsAlerts: boolean;
  scheduleRequestsAlerts: boolean;
}