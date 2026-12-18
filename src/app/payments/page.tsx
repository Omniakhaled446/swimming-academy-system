import PageShell from "@/components/layout/PageShell";
import PaymentsOverview from "@/features/admin/payments/components/PaymentsOverview";

export default function PaymentsPage() {
  return (
    <PageShell titleKey="payments.title" descriptionKey="payments.description">
      <PaymentsOverview />
    </PageShell>
  );
}
