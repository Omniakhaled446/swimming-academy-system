"use client";

import { useState } from "react";
import Tabs from "@/components/shared/Tabs";
import { useAcademy } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import ScheduleRequestsTable from "./ScheduleRequestsTable";
import SessionsPanel from "./SessionsPanel";

type TabId = "sessions" | "requests";

export default function ScheduleApprovalOverview() {
  const { t } = useTranslation();
  const { scheduleRequests } = useAcademy();
  const [tab, setTab] = useState<TabId>("sessions");

  const pending = scheduleRequests.filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-5">
      <Tabs
        label={t("nav.schedule")}
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "sessions", label: t("schedule.tabSessions") },
          { id: "requests", label: t("schedule.tabRequests"), count: pending },
        ]}
      />
      {tab === "sessions" ? <SessionsPanel /> : <ScheduleRequestsTable />}
    </div>
  );
}
