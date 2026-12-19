import PageShell from "@/components/layout/PageShell";
import PortalMakeupRequestsOverview from "@/features/admin/makeup-requests/PortalMakeupRequestsOverview";

export default function MakeupRequestsPage() {
  return (
    <PageShell titleKey="makeupRequests.title" descriptionKey="makeupRequests.description">
      <PortalMakeupRequestsOverview />
    </PageShell>
  );
}
