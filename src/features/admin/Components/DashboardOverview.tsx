"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import StatCard from "@/components/shared/StatCard";
import StatusBadge from "@/components/ui/statusBadge";
import { getEffectiveStatus, isExpiringSoon, getMissedSessions, liveEnrollments } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, timePart } from "@/lib/dates";
import { formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import AlertsSection, { type DashboardAlert } from "./AlertsSection";
import RecentSwimmersTable from "./RecentSwimmersTable";

export default function DashboardOverview() {
  const { t, language } = useTranslation();
  const data = useAcademy();
  const today = useToday();

  const days = data.notificationSettings.expiryReminderDays;
  const statuses = data.subscriptions.map((s) => getEffectiveStatus(data, s, today));

  const activeSubs = statuses.filter((s) => s === "active").length;
  const expiredSubs = statuses.filter((s) => s === "expired").length;
  const expiring = data.subscriptions.filter((s) => isExpiringSoon(data, s, today, days)).length;

  const pendingRequests = data.scheduleRequests.filter((r) => r.status === "pending").length;
  const openComplaints = data.complaints.filter((c) => c.status === "pending" || c.status === "in_progress").length;
  const missed = getMissedSessions(data, today).length;

  const alerts: DashboardAlert[] = [
    { id: "expiry", title: t("dashboard.alertExpiry", { days }), count: expiring, type: "warning", href: "/subscriptions" },
    { id: "requests", title: t("dashboard.alertRequests"), count: pendingRequests, type: "info", href: "/schedule" },
    { id: "complaints", title: t("dashboard.alertComplaints"), count: openComplaints, type: "danger", href: "/complaints" },
    { id: "makeups", title: t("dashboard.alertMakeups"), count: missed, type: "info", href: "/attendance" },
  ];

  const recent = [...data.swimmers]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)
    .map((swimmer) => {
      const latest = data.subscriptions
        .filter((s) => s.swimmerId === swimmer.id)
        .sort((a, b) => b.startDate.localeCompare(a.startDate))[0];
      return { swimmer, status: latest ? getEffectiveStatus(data, latest, today) : undefined };
    });

  const todaySessions = data.trainingSessions
    .filter((s) => datePart(s.startsAt) === today && s.status !== "cancelled")
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div className="space-y-8">
      <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title={t("dashboard.totalSwimmers")}
          value={data.swimmers.length.toLocaleString()}
          description={t("dashboard.activeSwimmers", { count: data.swimmers.filter((s) => s.isActive).length })}
          icon="🏊"
        />
        <StatCard
          title={t("dashboard.totalCoaches")}
          value={data.coaches.filter((c) => c.isActive).length.toLocaleString()}
          description={t("dashboard.activeCoaches")}
          icon="👨‍🏫"
        />
        <StatCard
          title={t("dashboard.activeSubscriptions")}
          value={activeSubs.toLocaleString()}
          description={t("dashboard.currentlyActive")}
          icon="📋"
        />
        <StatCard
          title={t("dashboard.expiringSoon")}
          value={expiring.toLocaleString()}
          description={t("dashboard.expiredCount", { count: expiredSubs })}
          tone={expiring > 0 ? "warning" : "default"}
          icon="⏰"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <AlertsSection alerts={alerts} />

        <Card title={t("dashboard.todaySessions")} description={t("dashboard.todaySessionsDescription")}>
          {todaySessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400 dark:text-slate-500">
              {t("dashboard.noSessionsToday")}
            </p>
          ) : (
            <ul className="space-y-3">
              {todaySessions.map((session) => (
                <li
                  key={session.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gray-100 p-3 text-sm dark:border-slate-800 dark:bg-[#070d19]/50"
                >
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-slate-100">{session.title}</p>
                    <p className="text-xs text-gray-500 dark:text-slate-400">
                      {formatTime(timePart(session.startsAt), language)} ·{" "}
                      {data.coaches.find((c) => c.id === session.coachId)?.fullName} ·{" "}
                      {liveEnrollments(data, session.id).length}/{session.capacity}
                    </p>
                  </div>
                  <StatusBadge status={session.status} />
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/attendance"
            className="mt-4 inline-block text-sm font-semibold text-secondary hover:underline dark:text-accent"
          >
            {t("dashboard.goToAttendance")}
          </Link>
        </Card>
      </div>

      <RecentSwimmersTable rows={recent} />
    </div>
  );
}
