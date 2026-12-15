import DashboardLayout from "@/components/layout/DashboardLayout";
import CoachPortal from "@/features/coach/CoachPortal";

export default function CoachPage() {
  return (
    <DashboardLayout role="coach">
      <CoachPortal />
    </DashboardLayout>
  );
}
