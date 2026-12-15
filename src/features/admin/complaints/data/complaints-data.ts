import type { Complaint } from "../types/complaint";

export const complaints: Complaint[] = [
  {
    id: 1,
    senderName: "Ahmed Mohamed",
    senderType: "swimmer",
    subject: "Training Schedule Issue",
    description: "My training session was changed without prior notice.",
    submissionDate: "2026-12-12",
    status: "new",
  },
  {
    id: 2,
    senderName: "Sara Ali",
    senderType: "swimmer",
    subject: "Subscription Problem",
    description: "My remaining sessions are not displayed correctly.",
    submissionDate: "2026-12-11",
    status: "in-progress",
  },
  {
    id: 3,
    senderName: "Omar Hassan",
    senderType: "coach",
    subject: "Working Hours",
    description: "I need clarification regarding my assigned working hours.",
    submissionDate: "2026-12-10",
    status: "resolved",
  },
  {
    id: 4,
    senderName: "Mariam Ahmed",
    senderType: "swimmer",
    subject: "Coach Feedback",
    description: "I would like to report an issue during a training session.",
    submissionDate: "2026-12-09",
    status: "new",
  },
  {
    id: 5,
    senderName: "Ali Mahmoud",
    senderType: "coach",
    subject: "Payment Inquiry",
    description: "I have a question about my monthly payment.",
    submissionDate: "2026-12-08",
    status: "rejected",
  },
];