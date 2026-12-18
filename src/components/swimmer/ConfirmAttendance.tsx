"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/statusBadge";
import { useTranslation } from "@/lib/i18n";

type Answer = "none" | "coming" | "not-coming";

export default function ConfirmAttendance() {
  const { t } = useTranslation();
  const [answer, setAnswer] = useState<Answer>("none");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setAnswer("coming")}>{t("sp.imComing")}</Button>
        <Button variant="outline" onClick={() => setAnswer("not-coming")}>
          {t("sp.iCantCome")}
        </Button>
      </div>

      <div aria-live="polite">
        {answer === "coming" && (
          <StatusBadge status="active" label={t("sp.att.confirmedMsg")} />
        )}
        {answer === "not-coming" && (
          <StatusBadge status="cancelled" label={t("sp.att.declinedMsg")} />
        )}
      </div>
    </div>
  );
}
