import type {
  DashboardStats,
  DashboardAlert,
  RecentSwimmer,
} from "../types/dashboard";

export const dashboardStats: DashboardStats = {
  totalSwimmers: 120,
  totalCoaches: 8,
  activeSubscriptions: 95,
  expiredSubscriptions: 25,
};

export const dashboardAlerts: DashboardAlert[] = [
  {
    id: 1,
    title: "Subscriptions Near Expiry",
    count: 5,
    type: "warning",
  },
  {
    id: 2,
    title: "Pending Schedule Requests",
    count: 3,
    type: "info",
  },
  {
    id: 3,
    title: "Unresolved Complaints",
    count: 2,
    type: "danger",
  },
];

export const recentSwimmers: RecentSwimmer[] = [
  {
    id: 1,
    name: "Ahmed Mohamed",
    level: "Beginner",
    subscriptionStatus: "active",
    joinDate: "2026-12-10",
  },
  {
    id: 2,
    name: "Sara Ali",
    level: "Intermediate",
    subscriptionStatus: "expired",
    joinDate: "2026-12-09",
  },
  {
    id: 3,
    name: "Omar Hassan",
    level: "Advanced",
    subscriptionStatus: "pending",
    joinDate: "2026-12-08",
  },
];