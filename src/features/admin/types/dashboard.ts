export interface DashboardStats {
  totalSwimmers: number;
  totalCoaches: number;
  activeSubscriptions: number;
  expiredSubscriptions: number;
}

export interface DashboardAlert {
  id: number;
  title: string;
  count: number;
  type: "warning" | "danger" | "info";
}

export interface RecentSwimmer {
  id: number;
  name: string;
  level: string;
  subscriptionStatus: "active" | "expired" | "pending";
  joinDate: string;
}