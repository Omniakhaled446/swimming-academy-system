import PageShell from "@/components/layout/PageShell";
import SwimmerRegistrationRequestsOverview from "@/features/admin/swimmers/components/SwimmerRegistrationRequestsOverview";
import SwimmersOverview from "@/features/admin/swimmers/components/SwimmersOverview";

export default function SwimmersPage() {
  return (
    <PageShell titleKey="swimmers.title" descriptionKey="swimmers.description">
      <div className="space-y-6">
        <SwimmerRegistrationRequestsOverview />
        <SwimmersOverview />
      </div>
    </PageShell>
  );
}
