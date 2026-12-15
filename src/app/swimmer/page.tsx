import DashboardLayout from "@/components/layout/DashboardLayout";
import SwimmerPortal from "@/features/swimmer/SwimmerPortal";

export default function SwimmerPage() {
  return (
    <DashboardLayout role="swimmer">
      <SwimmerPortal />
    </DashboardLayout>
  );
}
