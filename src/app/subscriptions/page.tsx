import PageShell from "@/components/layout/PageShell";
import PortalSubscriptionRequestsOverview from "@/features/admin/subscriptions/PortalSubscriptionRequestsOverview";
import SubscriptionsOverview from "@/features/admin/subscriptions/components/SubscriptionsOverview";

export default function SubscriptionsPage() {
  return (
    <PageShell titleKey="subs.title" descriptionKey="subs.description">
      <PortalSubscriptionRequestsOverview />
      <SubscriptionsOverview />
    </PageShell>
  );
}
