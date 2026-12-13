"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/statusBadge";

type Answer = "none" | "coming" | "not-coming";

export default function ConfirmAttendance() {
  const [answer, setAnswer] = useState<Answer>("none");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setAnswer("coming")}>I&apos;m coming</Button>
        <Button variant="outline" onClick={() => setAnswer("not-coming")}>
          I can&apos;t come
        </Button>
      </div>

      <div aria-live="polite">
        {answer === "coming" && (
          <StatusBadge status="active" label="You confirmed attendance" />
        )}
        {answer === "not-coming" && (
          <StatusBadge status="cancelled" label="You will not attend" />
        )}
      </div>
    </div>
  );
}