export type ComplaintStatus =
  | "new"
  | "in-progress"
  | "resolved"
  | "rejected";

export type ComplaintSender = "swimmer" | "coach";

export interface Complaint {
  id: number;
  senderName: string;
  senderType: ComplaintSender;
  subject: string;
  description: string;
  submissionDate: string;
  status: ComplaintStatus;
}