"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import {
  buildSessions,
  fmtDate,
  fmtLong,
  fmtShort,
  getGroups,
  groupLabel,
  parseISO,
  startOfToday,
  validUntil,
} from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, Panel, btnOutline, btnPrimary } from "@/components/swimmer/ui";

function Stat({ label, value, hint, hintClass = "text-gray-500" }: { label: string; value: string | number; hint: string; hintClass?: string }) {
  return (
    <Panel>
      <p className="font-bold text-[#0a3d62]">{label}</p>
      <p className="mt-3 text-3xl font-bold text-[#0a3d62]">{value}</p>
      <p className={`mt-2 text-sm ${hintClass}`}>{hint}</p>
    </Panel>
  );
}

export default function SwimmerDashboardPage() {
  const { ready, profile, subscription, responses, attendance, respond, notes } = useSwimmerProfile();

  if (!ready) return <SwimmerLayout><p className="text-gray-500">Loading...</p></SwimmerLayout>;

  const firstName = profile.name.split(" ")[0];

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title={`Welcome back, ${firstName}`} description="Choose a package to start your sessions" />
          <Panel>
            <p className="text-[#0a3d62]">You don&apos;t have an active subscription yet.</p>
            <Link href="/swimmer/subscription" className={`${btnPrimary} mt-4 inline-block`}>Choose a package</Link>
          </Panel>
        </div>
      </SwimmerLayout>
    );
  }

  const sessions = buildSessions(subscription);
  const groups = getGroups(subscription);
  const attended = sessions.filter((s) => attendance[s.id] === "attended").length;
  const latestNote = notes[0];
  const left = Math.max(subscription.packageSessions - attended, 0);
  const until = validUntil(subscription);
  const today = startOfToday();
  const next = sessions.find((s) => s.date >= today && !attendance[s.id]);
  const reply = next ? responses[next.id] : undefined;
  const needsRenew = left <= 1 || until < today || !next;

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title={`Welcome back, ${firstName}`} description="Your subscription and next session at a glance" />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Package" value={subscription.packageSessions} hint="Sessions in your plan" />
          <Stat label="Sessions Left" value={left} hint={`${attended} attended so far`} hintClass="text-emerald-600" />
          <Stat label="Valid Until" value={fmtShort(until)} hint="From your first session" />
          <Stat label="Level" value={profile.level} hint="Set by your captain" />
        </div>

        <div className="grid gap-5 lg:grid-cols-[2fr_3fr]">
          <Panel title="Latest note from your captain">
            {latestNote ? (
              <>
                <p className="text-sm text-gray-500">{fmtDate(parseISO(latestNote.date))}</p>
                <p className="mt-2 text-[#0a3d62]">{latestNote.text}</p>
                <div className="mt-4">
                  <Badge tone={latestNote.progress === "On track" ? "green" : "amber"}>Progress: {latestNote.progress}</Badge>
                </div>
              </>
            ) : (
              <p className="text-gray-500">Your captain&apos;s notes appear here after your first session.</p>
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
              <div className="text-[#0a3d62]">
                <p className="text-2xl font-bold">{fmtLong(next.date)}</p>
                <p className="mt-1">{next.group.start} - {next.group.end} | {next.group.location} | {next.group.level} group</p>
                <p className="text-sm text-gray-500">Captain Nour</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button className={btnOutline} onClick={() => respond(next.id, "declined")}>I can&apos;t come</button>
                  <button className={btnPrimary} onClick={() => respond(next.id, "confirmed")}>I&apos;m coming</button>
                </div>
                <p className="mt-3 text-sm text-gray-500">
                  Confirmation opens 24 hours before the session. A WhatsApp reminder asks the same question the night before.
                </p>
              </div>
            ) : (
              <p className="text-gray-500">No upcoming sessions. Renew your subscription to keep training.</p>
            )}
          </Panel>
        </div>

        {needsRenew && (
          <Panel className="bg-[#f1f8fb]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#0a3d62]">{next ? "Last session, please renew" : "Subscription ended, please renew"}</h2>
                <p className="text-sm text-gray-500">Renew to keep your place: {groups.map(groupLabel).join(" + ")}.</p>
              </div>
              <Link href="/swimmer/subscription" className={btnOutline}>Renew subscription</Link>
            </div>
          </Panel>
        )}
      </div>
    </SwimmerLayout>
  );
}