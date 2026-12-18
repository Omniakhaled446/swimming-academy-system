import PageShell from "@/components/layout/PageShell";
import DashboardOverview from "@/features/admin/Components/DashboardOverview";

export default function Home() {
  return (
    <PageShell titleKey="dashboard.title" descriptionKey="dashboard.description">
      <DashboardOverview />
    </PageShell>
  );
}
