"use client";

import { useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { saveRead, useSwimmerNotifications } from "@/components/swimmer/useSwimmerNotifications";
import { PageHeader, btnOutline, btnPrimary } from "@/components/swimmer/ui";

export default function NotificationsPage() {
  const { t } = useSwimmerText();
  const { loaded, items, unreadCount, readIds, markRead } = useSwimmerNotifications();
  const [filter, setFilter] = useState<"all" | "unread">("all");

  if (!loaded) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  const shown = filter === "unread" ? items.filter((i) => i.unread) : items;

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <PageHeader title={t("nav.notifications")} description={t("sp.nt.desc")} />
          <div className="flex flex-wrap gap-2">
            <button className={filter === "all" ? btnPrimary : btnOutline} onClick={() => setFilter("all")}>{t("sp.nt.all")}</button>
            <button className={filter === "unread" ? btnPrimary : btnOutline} onClick={() => setFilter("unread")}>
              {t("sp.nt.unread")}{unreadCount > 0 ? ` (${unreadCount})` : ""}
            </button>
            {unreadCount > 0 && (
              <button className={btnOutline} onClick={() => saveRead(Array.from(new Set([...readIds, ...items.map((i) => i.id)])))}>
                {t("sp.nt.markAll")}
              </button>
            )}
          </div>
        </div>

        <ul className="space-y-3">
          {shown.length === 0 && (
            <li className="rounded-2xl bg-white p-6 text-center text-gray-500 ring-1 ring-sky-100 dark:bg-[#0f172a] dark:text-slate-400 dark:ring-slate-800">
              {filter === "unread" ? t("sp.nt.caughtUp") : t("sp.nt.empty")}
            </li>
          )}
          {shown.map((n) => (
            <li
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ring-1 ${
                n.unread
                  ? "bg-surface ring-sky-200 dark:bg-[#070d19] dark:ring-sky-900/70"
                  : "bg-white ring-sky-100 dark:bg-[#0f172a] dark:ring-slate-800"
              }`}
            >
              <div className="flex min-w-[240px] flex-1 items-start gap-3 text-primary dark:text-slate-100">
                <button
                  onClick={() => markRead(n.id)}
                  aria-label={n.unread ? t("sp.nt.markRead") : t("sp.nt.read")}
                  title={n.unread ? t("sp.nt.markRead") : t("sp.nt.read")}
                  className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.unread ? "bg-secondary dark:bg-sky-400" : "bg-slate-300 dark:bg-slate-600"}`}
                />
                <div>
                  <p className="font-bold">{n.title}</p>
                  <p className="text-sm text-gray-600 dark:text-slate-400">{n.body}</p>
                </div>
              </div>
              {n.action}
            </li>
          ))}
        </ul>
      </div>
    </SwimmerLayout>
  );
}
