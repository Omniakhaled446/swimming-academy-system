import PageShell from "@/components/layout/PageShell";
import SwimmersOverview from "@/features/admin/swimmers/components/SwimmersOverview";

export default function SwimmersPage() {
  return (
    <PageShell titleKey="swimmers.title" descriptionKey="swimmers.description">
      <SwimmersOverview />
    </PageShell>
  );
}
