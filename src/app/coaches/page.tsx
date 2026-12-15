import PageShell from "@/components/layout/PageShell";
import CoachesOverview from "@/features/admin/coaches/components/CoachesOverview";

export default function CoachesPage() {
  return (
    <PageShell titleKey="coaches.title" descriptionKey="coaches.description">
      <CoachesOverview />
    </PageShell>
  );
}
