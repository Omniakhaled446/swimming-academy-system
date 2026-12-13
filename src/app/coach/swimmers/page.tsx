"use client";

import { useState } from "react";
import FeedbackForm from "@/components/coach/FeedbackForm";
import Button from "@/components/ui/Button";
import { myGroups } from "@/lib/coach/admin";
import { useCurrentCoach } from "@/lib/coach/session";
import { useSwimmers } from "@/lib/coach/swimmers";

export default function CoachSwimmersPage() {
  const coach = useCurrentCoach();
  const swimmers = useSwimmers();
  const [open, setOpen] = useState("");

  const groups = myGroups
    .map((group) => ({
      group,
      swimmers: swimmers.filter((s) => s.groupIds.includes(group.id)),
    }))
    .filter((item) => item.swimmers.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Swimmers</h1>
        <p className="mt-2 text-sm text-gray-500">
          Swimmers registered in your sessions.
        </p>
      </div>

      {groups.length === 0 && (
        <p className="rounded-2xl bg-white p-5 text-sm text-gray-400 shadow-sm">
          No swimmers have registered in your sessions yet.
        </p>
      )}

      {groups.map(({ group, swimmers }) => (
        <section key={group.id} className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-primary">
            {group.dayLabel} {group.start} - {group.end} | {group.location} (
            {swimmers.length})
          </h2>

          <div className="space-y-3">
            {swimmers.map((swimmer) => {
              const id = `${group.id}-${swimmer.name}`;

              return (
                <div key={id} className="space-y-3 rounded-xl bg-gray-50 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">{swimmer.name}</p>
                      <p className="text-xs text-gray-500">
                        {swimmer.age && `Age ${swimmer.age} | `}
                        {swimmer.phone} | {swimmer.level}
                      </p>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setOpen(open === id ? "" : id)}
                    >
                      {open === id ? "Close" : "Level & Feedback"}
                    </Button>
                  </div>

                  {open === id && coach && (
                    <FeedbackForm swimmer={swimmer} coachName={coach.fullName} />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
