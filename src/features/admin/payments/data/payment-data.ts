import type { CoachPayment } from "../types/payment";

export const payments: CoachPayment[] = [
  {
    id: 1,
    coachName: "Ahmed Mohamed",
    month: "December 2026",
    actualTeachingHours: 32,
    hourlyRate: 100,
    totalEarnings: 3200,
    status: "paid",
    paymentDate: "2026-12-10",
  },
  {
    id: 2,
    coachName: "Sara Ali",
    month: "December 2026",
    actualTeachingHours: 28,
    hourlyRate: 100,
    totalEarnings: 2800,
    status: "pending",
  },
  {
    id: 3,
    coachName: "Omar Hassan",
    month: "December 2026",
    actualTeachingHours: 40,
    hourlyRate: 100,
    totalEarnings: 4000,
    status: "pending",
  },
  {
    id: 4,
    coachName: "Mariam Ahmed",
    month: "December 2026",
    actualTeachingHours: 25,
    hourlyRate: 100,
    totalEarnings: 2500,
    status: "paid",
    paymentDate: "2026-12-12",
  },
];