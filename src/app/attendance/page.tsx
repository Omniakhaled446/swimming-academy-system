import PageShell from "@/components/layout/PageShell";
import AttendanceOverview from "@/features/admin/attendance/components/AttendanceOverview";

export default function AttendancePage() {
  return (
    <PageShell titleKey="attendance.title" descriptionKey="attendance.description">
      <AttendanceOverview />
    </PageShell>
  );
}
