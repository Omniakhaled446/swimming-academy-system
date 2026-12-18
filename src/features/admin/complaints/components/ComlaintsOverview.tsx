"use client";

import { useState } from "react";
import Modal from "@/components/shared/Modal";
import StatCard from "@/components/shared/StatCard";
import { useAcademy } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import ComplaintDetails from "./ComplaintDetails";
import ComplaintsTable from "./complaintsTable";

export default function ComplaintsOverview() {
  const { t } = useTranslation();
  const { complaints } = useAcademy();
  const [openId, setOpenId] = useState<string | null>(null);

  const open = complaints.find((c) => c.id === openId);
  const count = (s: string) => complaints.filter((c) => c.status === s).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title={t("complaints.total")} value={complaints.length} icon="💬" />
        <StatCard title={t("complaints.newOnes")} value={count("pending")} tone="warning" icon="🆕" />
        <StatCard title={t("status.in_progress")} value={count("in_progress")} icon="🛠️" />
        <StatCard title={t("status.resolved")} value={count("resolved")} tone="success" icon="✅" />
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("complaints.all")}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t("complaints.allDescription")}</p>
        </div>
        <ComplaintsTable complaints={complaints} onOpen={(c) => setOpenId(c.id)} />
      </section>

      <Modal open={Boolean(open)} title={t("complaints.details")} onClose={() => setOpenId(null)} size="lg">
        {open && <ComplaintDetails key={open.id} complaint={open} onClose={() => setOpenId(null)} />}
      </Modal>
    </div>
  );
}
