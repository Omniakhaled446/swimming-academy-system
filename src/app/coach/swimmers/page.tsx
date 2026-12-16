"use client";

import { useState } from "react";
import FeedbackForm from "@/components/coach/FeedbackForm";
import GroupMessageForm from "@/components/coach/GroupMessageForm";
import { Badge, PageHeader, Panel, StatCard, btnOutline, btnPrimary } from "@/components/swimmer/ui";
import { calculateAge } from "@/lib/age";
import { myGroups } from "@/lib/coach/admin";
import { useCurrentCoach } from "@/lib/coach/session";
import { useSwimmers } from "@/lib/coach/swimmers";

export default function CoachSwimmersPage() {
  const coach = useCurrentCoach();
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
      <PageHeader title="Swimmers" description="Swimmers registered in your sessions." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon="user" label="Total swimmers" value={mine.length} />
        <StatCard icon="calendar" label="My groups" value={groups.length} />
        <StatCard icon="chart" label="Beginners" value={mine.filter((s) => s.level === "Beginner").length} />
      </div>

      {groups.length === 0 && (
        <Panel>
          <p className="text-sm text-gray-400">No swimmers have registered in your sessions yet.</p>
        </Panel>
      )}

      {groups.map(({ group, swimmers }) => (
        <Panel key={group.id}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-primary">
              <bdi dir="ltr">
                {group.dayLabel} {group.start} - {group.end} | {group.location}{" "}
                ({swimmers.length})
              </bdi>
            </h2>

            <button
              type="button"
              className={btnPrimary}
              onClick={() => setOpenGroup(openGroup === group.id ? 0 : group.id)}
            >
              {openGroup === group.id ? "Close" : "Message to Group"}
            </button>
          </div>

          {openGroup === group.id && coach && (
            <div className="mb-3">
              <GroupMessageForm groupId={group.id} swimmers={swimmers} coachName={coach.fullName} />
            </div>
          )}

          <ul className="divide-y divide-sky-100">
            {swimmers.map((swimmer) => {
              const id = `${group.id}-${swimmer.name}`;

              return (
                <li key={id} className="space-y-3 py-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-white">
                      {swimmer.name.charAt(0).toUpperCase()}
                    </span>
                    <div className="min-w-[60%] flex-1 sm:min-w-0">
                      <p className="font-semibold text-primary">{swimmer.name}</p>
                      <p className="text-xs text-gray-500">
                        <bdi dir="ltr">
                          {calculateAge(swimmer.dateOfBirth) !== null && `Age ${calculateAge(swimmer.dateOfBirth)} | `}
                          {swimmer.phone}
                        </bdi>
                      </p>
                    </div>
                    <Badge tone="blue">{swimmer.level}</Badge>
                    <button type="button" className={btnOutline} onClick={() => setOpen(open === id ? "" : id)}>
                      {open === id ? "Close" : "Level & Feedback"}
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