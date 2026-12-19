"use client";

import { useState } from "react";
import Tabs from "@/components/shared/Tabs";
import { getMissedSessions } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { useTranslation } from "@/lib/i18n";
import AttendanceSessions from "./AttendanceSessions";
import BalancesPanel from "./BalancesPanel";
import MakeupsPanel from "./MakeupsPanel";
import PortalAttendancePanel from "./PortalAttendancePanel";

type TabId = "record" | "portal" | "makeups" | "balances";

export default function AttendanceOverview() {
  const { t } = useTranslation();
  const data = useAcademy();
  const today = useToday();
  const [tab, setTab] = useState<TabId>("record");

  const missed = getMissedSessions(data, today).length;

  return (
    <div className="space-y-5">
      <Tabs
        label={t("nav.attendance")}
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "record", label: t("attendance.tabRecord") },
          { id: "portal", label: t("portalAtt.tab") },
          { id: "makeups", label: t("attendance.tabMakeups"), count: missed },
          { id: "balances", label: t("attendance.tabBalances") },
        ]}
      />
      {tab === "record" && <AttendanceSessions />}
      {tab === "portal" && <PortalAttendancePanel />}
      {tab === "makeups" && <MakeupsPanel />}
      {tab === "balances" && <BalancesPanel />}
    </div>
  );
}
