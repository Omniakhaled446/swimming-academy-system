export type SubscriptionStatus = "active" | "expired" | "pending";

export interface Subscription {
  id: number;
  swimmerName: string;
  subscriptionNumber: string;
  startDate: string;
  endDate: string;
  totalSessions: number;
  usedSessions: number;
  remainingSessions: number;
  status: SubscriptionStatus;
}