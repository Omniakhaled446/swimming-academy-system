"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { getGroups, parseISO, startOfToday } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { Badge, PageHeader, Panel, StatCard, btnOutline, btnPrimary } from "@/components/swimmer/ui";

export default function SwimmerDashboardPage() {
  const { ready, profile, subscription, responses, attendance, respond, notes } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  const firstName = profile.name.split(" ")[0];

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title={t("sp.dash.welcomeBack", { name: firstName })} description={t("sp.dash.chooseToStart")} />
          <Panel>
            <p className="text-primary dark:text-slate-100">{t("sp.dash.noSub")}</p>
            <Link href="/swimmer/subscription" className={`${btnPrimary} mt-4 inline-block`}>{t("sp.chooseUpgrade")}</Link>
          </Panel>
        </div>
      </SwimmerLayout>
    );
  }

  const sessions = sessionsForSubscription(subscription);
  const groups = getGroups(subscription);
  const attended = sessions.filter((s) => attendance[s.id] === "attended").length;
  const latestNote = notes[0];
  const left = Math.max(subscription.packageSessions - attended, 0);
  const until = validUntil(subscription);
  const today = startOfToday();
  const next = sessions.find((s) => sessionDate(s) >= today && !attendance[s.id]);
  const reply = next ? responses[next.id] : undefined;
  const needsRenew = left <= 1 || until < today || !next;

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title={t("sp.dash.welcome", { name: firstName })} description={t("sp.dash.glance")} />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard icon="card" label={t("sp.package")} value={subscription.packageSessions} hint={t("sp.dash.sessionsInPlan")} />
          <StatCard icon="calendar" label={t("sp.dash.sessionsLeft")} value={left} hint={t("sp.dash.attendedSoFar", { n: attended })} />
          <StatCard icon="clock" label={t("sp.validUntil")} value={x.fmtShort(until)} hint={t("sp.dash.fromFirst")} />
          <StatCard icon="chart" label={t("sp.level")} value={x.level(profile.level)} hint={t("sp.dash.setByCaptain")} />
        </div>

        <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
          <Panel title={t("sp.dash.latestNote")}>
            {latestNote ? (
              <>
                <p className="text-sm text-gray-500 dark:text-slate-400">{x.fmtDate(parseISO(latestNote.date))}</p>
                <p className="mt-2 text-primary dark:text-slate-100">{latestNote.text}</p>
                <div className="mt-4">
                  <Badge tone={latestNote.progress === "On track" ? "green" : "amber"}>
                    {t("sp.progressLabel", { status: x.progress(latestNote.progress) })}
                  </Badge>
                </div>
              </>
            ) : (
              <p className="text-gray-500 dark:text-slate-400">{t("sp.dash.notesEmpty")}</p>
            )}
          </Panel>

          <Panel
            title={t("sp.dash.nextSession")}
            right={
              next && (
                <Badge tone={reply === "confirmed" ? "green" : reply === "declined" ? "red" : "amber"}>
                  {reply === "confirmed" ? t("sp.confirmed") : reply === "declined" ? t("sp.cantCome") : t("sp.dash.awaiting")}
                </Badge>
              )
            }
          >
            {next ? (
              <div className="text-primary dark:text-slate-100">
                <p className="text-2xl font-bold">{x.fmtLong(sessionDate(next))}</p>
                <p className="mt-1">{x.timeRange(next)} | {x.location(next.location)}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">{latestNote?.captain ?? t("sp.dash.captainNone")}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button className={btnOutline} onClick={() => respond(next.id, "declined")}>{t("sp.iCantCome")}</button>
                  <button className={btnPrimary} onClick={() => respond(next.id, "confirmed")}>{t("sp.imComing")}</button>
                </div>
                <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">{t("sp.dash.confirmNote")}</p>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-slate-400">{t("sp.dash.noUpcoming")}</p>
            )}
          </Panel>
        </div>

        {needsRenew && (
          <Panel className="bg-surface dark:bg-[#070d19] dark:ring-1 dark:ring-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-primary dark:text-slate-100">{next ? t("sp.dash.lastRenew") : t("sp.dash.endedRenew")}</h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">
                  {t("sp.dash.renewKeep", { groups: groups.map((g) => x.groupLabel(g)).join(" + ") })}
                </p>
              </div>
              <Link href="/swimmer/subscription" className={btnOutline}>{t("sp.renewSub")}</Link>
            </div>
          </Panel>
        )}
      </div>
    </SwimmerLayout>
  );
}
