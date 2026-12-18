"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import {
  fmtDate,
  fmtLong,
  fmtShort,
  getGroups,
  groupLabel,
  parseISO,
  startOfToday,
} from "@/components/swimmer/swimmerData";
import { fmtTimeRange, sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { Badge, PageHeader, Panel, StatCard, btnOutline, btnPrimary } from "@/components/swimmer/ui";

export default function SwimmerDashboardPage() {
  const { ready, profile, subscription, responses, attendance, respond, notes } = useSwimmerProfile();

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">Loading...</p></SwimmerLayout>;

  const firstName = profile.name.split(" ")[0];

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title={`Welcome back, ${firstName}`} description="Choose a package to start your sessions" />
          <Panel>
            <p className="text-primary dark:text-slate-100">You don&apos;t have an active subscription yet.</p>
            <Link href="/swimmer/subscription" className={`${btnPrimary} mt-4 inline-block`}>Choose a package</Link>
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
        <PageHeader title={`Welcome, ${firstName}! 👋`} description="Your subscription and next session at a glance" />

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard icon="card" label="Package" value={subscription.packageSessions} hint="Sessions in your plan" />
          <StatCard icon="calendar" label="Sessions Left" value={left} hint={`${attended} attended so far`} />
          <StatCard icon="clock" label="Valid Until" value={fmtShort(until)} hint="From your first session" />
          <StatCard icon="chart" label="Level" value={profile.level} hint="Set by your captain" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
          <Panel title="Latest note from your captain">
            {latestNote ? (
              <>
                <p className="text-sm text-gray-500 dark:text-slate-400">{fmtDate(parseISO(latestNote.date))}</p>
                <p className="mt-2 text-primary dark:text-slate-100">{latestNote.text}</p>
                <div className="mt-4">
                  <Badge tone={latestNote.progress === "On track" ? "green" : "amber"}>Progress: {latestNote.progress}</Badge>
                </div>
              </>
            ) : (
              <p className="text-gray-500 dark:text-slate-400">Your captain&apos;s notes appear here after your first session.</p>
            )}
          </Panel>

          <Panel
            title="Next session"
            right={
              next && (
                <Badge tone={reply === "confirmed" ? "green" : reply === "declined" ? "red" : "amber"}>
                  {reply === "confirmed" ? "Confirmed" : reply === "declined" ? "Can't come" : "Awaiting your confirmation"}
                </Badge>
              )
            }
          >
            {next ? (
              <div className="text-primary dark:text-slate-100">
                <p className="text-2xl font-bold">{fmtLong(sessionDate(next))}</p>
                <p className="mt-1">{fmtTimeRange(next)} | {next.location}</p>
                <p className="text-sm text-gray-500 dark:text-slate-400">{latestNote?.captain ?? "Captain not assigned yet"}</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button className={btnOutline} onClick={() => respond(next.id, "declined")}>I can&apos;t come</button>
                  <button className={btnPrimary} onClick={() => respond(next.id, "confirmed")}>I&apos;m coming</button>
                </div>
                <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">
                  Confirmation opens 24 hours before the session. A WhatsApp reminder asks the same question the night before.
                </p>
              </div>
            ) : (
              <p className="text-gray-500 dark:text-slate-400">No upcoming sessions. Renew your subscription to keep training.</p>
            )}
          </Panel>
        </div>

        {needsRenew && (
          <Panel className="bg-surface dark:bg-[#070d19] dark:ring-1 dark:ring-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-primary dark:text-slate-100">{next ? "Last session, please renew" : "Subscription ended, please renew"}</h2>
                <p className="text-sm text-gray-500 dark:text-slate-400">Renew to keep your place: {groups.map(groupLabel).join(" + ")}.</p>
              </div>
              <Link href="/swimmer/subscription" className={btnOutline}>Renew subscription</Link>
            </div>
          </Panel>
        )}
      </div>
    </SwimmerLayout>
  );
}
