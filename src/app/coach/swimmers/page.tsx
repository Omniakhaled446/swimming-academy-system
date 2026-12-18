"use client";

import { useState } from "react";
import FeedbackForm from "@/components/coach/FeedbackForm";
import GroupMessageForm from "@/components/coach/GroupMessageForm";
import { Badge, PageHeader, Panel, StatCard, btnOutline, btnPrimary } from "@/components/swimmer/ui";
import { calculateAge } from "@/lib/age";
import { useMyGroups } from "@/lib/coach/admin";
import { useCurrentCoach } from "@/lib/coach/session";
import { useSwimmers } from "@/lib/coach/swimmers";
import { useCoachT } from "@/lib/coach/i18n";

export default function CoachSwimmersPage() {
  const coach = useCurrentCoach();
  const { t, weekday, range, level } = useCoachT();
  const myGroups = useMyGroups(coach?.key);
  const swimmers = useSwimmers();
  const [open, setOpen] = useState("");
  const [openGroup, setOpenGroup] = useState(0);

  const groups = myGroups
    .map((group) => ({
      group,
      swimmers: swimmers.filter((s) => s.groupIds.includes(group.id)),
    }))
    .filter((item) => item.swimmers.length > 0);

  const mine = swimmers.filter((s) => myGroups.some((g) => s.groupIds.includes(g.id)));

  return (
    <div className="space-y-6">
      <PageHeader title={t("sw.title")} description={t("sw.desc")} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="user" label={t("sw.total")} value={mine.length} />
        <StatCard icon="calendar" label={t("sw.groups")} value={groups.length} />
        <StatCard icon="chart" label={t("sw.beginners")} value={mine.filter((s) => s.level === "Beginner").length} />
      </div>

      {groups.length === 0 && (
        <Panel>
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("sw.none")}</p>
        </Panel>
      )}

      {groups.map(({ group, swimmers }) => (
        <Panel key={group.id}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-primary dark:text-slate-100">
              {weekday(group.weekday)} {range(group.start, group.end)} | <bdi>{group.location}</bdi>{" "}
              ({swimmers.length})
            </h2>

            <button
              type="button"
              className={btnPrimary}
              onClick={() => setOpenGroup(openGroup === group.id ? 0 : group.id)}
            >
              {openGroup === group.id ? t("sw.close") : t("sw.messageGroup")}
            </button>
          </div>

          {openGroup === group.id && coach && (
            <div className="mb-3">
              <GroupMessageForm groupId={group.id} swimmers={swimmers} coachName={coach.fullName} />
            </div>
          )}

          <ul className="divide-y divide-sky-100 dark:divide-slate-800">
            {swimmers.map((swimmer) => {
              const id = `${group.id}-${swimmer.name}`;
              const age = calculateAge(swimmer.dateOfBirth);

              return (
                <li key={id} className="space-y-3 py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-white dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-700">
                      {swimmer.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-[60%] flex-1 sm:min-w-0">
                      <p className="font-semibold text-primary dark:text-slate-100">{swimmer.name}</p>
                      <p className="text-xs text-gray-500 dark:text-slate-400">
                        <bdi dir="ltr">
                          {age !== null && `${t("sw.age", { n: age })} | `}
                          {swimmer.phone}
                        </bdi>
                      </p>
                    </div>
                    <Badge tone="blue">{level(swimmer.level)}</Badge>
                    <button type="button" className={btnOutline} onClick={() => setOpen(open === id ? "" : id)}>
                      {open === id ? t("sw.close") : t("sw.levelFeedback")}
                    </button>
                  </div>

                  {open === id && coach && <FeedbackForm swimmer={swimmer} coachName={coach.fullName} />}
                </li>
              );
            })}
          </ul>
        </Panel>
      ))}
    </div>
  );
}
