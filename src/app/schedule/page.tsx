import PageShell from "@/components/layout/PageShell";
import ScheduleApprovalOverview from "@/features/admin/schedule-approval/components/ScheduleApprovalOverview";

export default function SchedulePage() {
  return (
    <PageShell titleKey="schedule.title" descriptionKey="schedule.description">
      <ScheduleApprovalOverview />
    </PageShell>
  );
}
