import CoachDashboardLayout from "@/components/coach/CoachDashboardLayout";

export default function CoachLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <CoachDashboardLayout>{children}</CoachDashboardLayout>;
}
