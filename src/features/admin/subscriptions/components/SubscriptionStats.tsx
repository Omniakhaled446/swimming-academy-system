"use client";

import StatCard from "@/components/shared/StatCard";
import { useTranslation } from "@/lib/i18n";

interface SubscriptionStatsProps {
  total: number;
  active: number;
  expiring: number;
  expired: number;
}

export default function SubscriptionStats({
  total,
  active,
  expiring,
  expired,
}: SubscriptionStatsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard title={t("subs.totalSubs")} value={total} icon="📋" />
      <StatCard title={t("subs.activeSubs")} value={active} tone="success" icon="✅" />
      <StatCard title={t("subs.expiringSoon")} value={expiring} tone="warning" icon="⏰" />
      <StatCard title={t("subs.expiredSubs")} value={expired} tone="danger" icon="⚠️" />
    </div>
  );
}
