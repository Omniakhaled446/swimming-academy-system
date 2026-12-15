import PageShell from "@/components/layout/PageShell";
import ComplaintsOverview from "@/features/admin/complaints/components/ComlaintsOverview";

export default function ComplaintsPage() {
  return (
    <PageShell titleKey="complaints.title" descriptionKey="complaints.description">
      <ComplaintsOverview />
    </PageShell>
  );
}
