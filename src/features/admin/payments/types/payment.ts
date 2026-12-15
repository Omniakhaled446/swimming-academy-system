export type PaymentStatus = "paid" | "pending";

export interface CoachPayment {
  id: number;
  coachName: string;
  month: string;
  actualTeachingHours: number;
  hourlyRate: number;
  totalEarnings: number;
  status: PaymentStatus;
  paymentDate?: string;
}