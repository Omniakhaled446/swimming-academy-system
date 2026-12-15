import PageShell from "@/components/layout/PageShell";
import SubscriptionsOverview from "@/features/admin/subscriptions/components/SubscriptionsOverview";

export default function SubscriptionsPage() {
  return (
    <PageShell titleKey="subs.title" descriptionKey="subs.description">
      <SubscriptionsOverview />
    </PageShell>
  );
}
