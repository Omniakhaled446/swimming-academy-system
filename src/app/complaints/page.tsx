"use client";

import { useRouter } from "next/navigation";
import ComplaintForm from "@/components/shared/ComplaintForm";
import { Waves } from "@/components/layout/Icons";
import { btnOutline } from "@/components/swimmer/ui";
import { useCoachT } from "@/lib/coach/i18n";

export default function ComplaintsPage() {
  const router = useRouter();
  const { t } = useCoachT();

  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-background to-white">
      <div className="mx-auto w-full max-w-2xl flex-1 space-y-5 p-4 sm:py-10">
        <button type="button" className={btnOutline} onClick={() => router.back()}>
          {t("cp.back")}
        </button>
        <ComplaintForm />
      </div>
      <Waves className="h-16" />
    </main>
  );
}
