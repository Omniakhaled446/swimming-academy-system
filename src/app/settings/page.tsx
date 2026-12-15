import PageShell from "@/components/layout/PageShell";
import SettingOverview from "@/features/admin/settings/components/SettingOverview";

export default function SettingsPage() {
  return (
    <PageShell titleKey="settings.title" descriptionKey="settings.description">
      <SettingOverview />
    </PageShell>
  );
}
