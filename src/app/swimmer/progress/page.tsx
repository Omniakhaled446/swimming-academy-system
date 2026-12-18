"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { fmtDate, parseISO } from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, Panel, btnPrimary } from "@/components/swimmer/ui";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function MyProgressPage() {
  const { ready, profile, subscription, notes } = useSwimmerProfile();

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">Loading...</p></SwimmerLayout>;

  const levelIndex = Math.max(LEVELS.indexOf(profile.level), 0);
  const nextLevel = LEVELS[levelIndex + 1];

  // everything below comes from what the captain sent. Zero until then.
  const latestEval = notes.find((n) => n.evaluation)?.evaluation;
  const latestPercent = notes.find((n) => typeof n.levelProgress === "number")?.levelProgress ?? 0;
  const percent = nextLevel ? latestPercent : 100;

  const evaluation = [
    { skill: "Breathing", value: latestEval?.breathing ?? 0 },
    { skill: "Kick", value: latestEval?.kick ?? 0 },
    { skill: "Arm stroke", value: latestEval?.armStroke ?? 0 },
  ];
  const badge = (v: number) =>
    !latestEval ? { text: "-", tone: "gray" as const } : v >= 60 ? { text: "Good", tone: "green" as const } : { text: "Practice", tone: "gray" as const };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title="My Progress" description="Updated by your captain after every session" />

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title="Current level" right={<Badge tone="blue">{profile.level}</Badge>}>
            <div className="grid grid-cols-3 text-sm text-primary dark:text-slate-100">
              {LEVELS.map((l, i) => (
                <div key={l}>
                  <p className="font-bold">{l}</p>
                  <p className="text-gray-500 dark:text-slate-400">{i === levelIndex ? "Current" : i === levelIndex + 1 ? "Next" : i < levelIndex ? "Done" : "Later"}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-secondary dark:bg-sky-500" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              {nextLevel
                ? `${percent}% of the way to ${nextLevel}. Level changes are made by your captain.`
                : "You are at the top level. Keep it up!"}
            </p>
          </Panel>

          <Panel title="Weekly evaluation">
            <ul className="space-y-3">
              {evaluation.map((e) => {
                const b = badge(e.value);
                return (
                  <li key={e.skill} className="grid grid-cols-[90px_1fr_90px] items-center gap-3 text-sm text-primary dark:text-slate-100">
                    <span>{e.skill}</span>
                    <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-secondary dark:bg-sky-500" style={{ width: `${e.value}%` }} /></div>
                    <Badge tone={b.tone}>{b.text}</Badge>
                  </li>
                );
              })}
            </ul>
            {!latestEval && <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">Your captain adds your evaluation after your sessions.</p>}
          </Panel>
        </div>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">Notes from your captain</h2>

          {!subscription && (
            <Panel className="mb-3">
              <p className="text-primary dark:text-slate-100">Subscribe to start your sessions and get notes from your captain.</p>
              <Link href="/swimmer/subscription" className={`${btnPrimary} mt-3 inline-block`}>Choose a package</Link>
            </Panel>
          )}

          {notes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-sky-300 bg-sky-50/60 p-3 text-sm text-gray-600 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-400">
              No notes yet. A new note appears here after each session you attend.
            </p>
          ) : (
            <div className="space-y-3">
              {notes.map((n) => (
                <Panel key={n.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3 text-primary dark:text-slate-100">
                    <div>
                      <p className="font-bold">{fmtDate(parseISO(n.date))}</p>
                      <p className="text-sm text-gray-500 dark:text-slate-400">{n.captain}</p>
                    </div>
                    <p className="min-w-[240px] flex-1">{n.text}</p>
                    <Badge tone={n.progress === "On track" ? "blue" : "amber"}>Progress: {n.progress}</Badge>
                  </div>
                </Panel>
              ))}
            </div>
          )}
        </div>
      </div>
    </SwimmerLayout>
  );
}
