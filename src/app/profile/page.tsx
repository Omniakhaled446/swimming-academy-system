import PageShell from "@/components/layout/PageShell";
import ProfileOverview from "@/features/admin/profile/components/ProfileOverview";

export default function ProfilePage() {
  return (
    <PageShell titleKey="profile.title" descriptionKey="profile.description">
      <ProfileOverview />
    </PageShell>
  );
}
