"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { parseISO } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { Badge, PageHeader, Panel, btnPrimary } from "@/components/swimmer/ui";

// stored values stay in English; x.level() translates them for display
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export default function MyProgressPage() {
  const { ready, profile, subscription, notes } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  const levelIndex = Math.max(LEVELS.indexOf(profile.level), 0);
  const nextLevel = LEVELS[levelIndex + 1];

  // everything below comes from what the captain sent. Zero until then.
  const latestEval = notes.find((n) => n.evaluation)?.evaluation;
  const latestPercent = notes.find((n) => typeof n.levelProgress === "number")?.levelProgress ?? 0;
  const percent = nextLevel ? latestPercent : 100;

  const evaluation = [
    { skill: t("sp.prog.breathing"), value: latestEval?.breathing ?? 0 },
    { skill: t("sp.prog.kick"), value: latestEval?.kick ?? 0 },
    { skill: t("sp.prog.arm"), value: latestEval?.armStroke ?? 0 },
  ];
  const badge = (v: number) =>
    !latestEval ? { text: "-", tone: "gray" as const } : v >= 60 ? { text: t("sp.prog.good"), tone: "green" as const } : { text: t("sp.prog.practice"), tone: "gray" as const };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title={t("sp.prog.title")} description={t("sp.prog.desc")} />

        <div className="grid gap-5 lg:grid-cols-2">
          <Panel title={t("sp.prog.curLevel")} right={<Badge tone="blue">{x.level(profile.level)}</Badge>}>
            <div className="grid grid-cols-3 text-sm text-primary dark:text-slate-100">
              {LEVELS.map((l, i) => (
                <div key={l}>
                  <p className="font-bold">{x.level(l)}</p>
                  <p className="text-gray-500 dark:text-slate-400">{i === levelIndex ? t("sp.prog.current") : i === levelIndex + 1 ? t("sp.prog.next") : i < levelIndex ? t("sp.prog.done") : t("sp.prog.later")}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 h-2.5 rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-secondary dark:bg-sky-500" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-slate-400">
              {nextLevel
                ? t("sp.prog.toward", { percent, level: x.level(nextLevel) })
                : t("sp.prog.top")}
            </p>
          </Panel>

          <Panel title={t("sp.prog.weekly")}>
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
            {!latestEval && <p className="mt-3 text-sm text-gray-500 dark:text-slate-400">{t("sp.prog.evalEmpty")}</p>}
          </Panel>
        </div>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">{t("sp.prog.notesTitle")}</h2>

          {!subscription && (
            <Panel className="mb-3">
              <p className="text-primary dark:text-slate-100">{t("sp.prog.subscribeNote")}</p>
              <Link href="/swimmer/subscription" className={`${btnPrimary} mt-3 inline-block`}>{t("sp.chooseUpgrade")}</Link>
            </Panel>
          )}

          {notes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-sky-300 bg-sky-50/60 p-3 text-sm text-gray-600 dark:border-slate-700 dark:bg-[#070d19] dark:text-slate-400">
              {t("sp.prog.noNotes")}
            </p>
          ) : (
            <div className="space-y-3">
              {notes.map((n) => (
                <Panel key={n.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3 text-primary dark:text-slate-100">
                    <div>
                      <p className="font-bold">{x.fmtDate(parseISO(n.date))}</p>
                      <p className="text-sm text-gray-500 dark:text-slate-400">{n.captain}</p>
                    </div>
                    <p className="min-w-[240px] flex-1">{n.text}</p>
                    <Badge tone={n.progress === "On track" ? "blue" : "amber"}>{t("sp.progressLabel", { status: x.progress(n.progress) })}</Badge>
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
