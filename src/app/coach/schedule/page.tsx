"use client";

import { useState } from "react";
import { addDays, startOfToday } from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, Panel, btnOutline, btnPrimary } from "@/components/swimmer/ui";
import { useMyGroups } from "@/lib/coach/admin";
import { Answer, setAttendance, useAttendance } from "@/lib/coach/attendance";
import { canSendExcuse, EXCUSE_NOTICE_HOURS, PENALTY_HOURS, submitExcuse, useExcuses } from "@/lib/coach/excuses";
import { useCurrentCoach } from "@/lib/coach/session";
import { DatedSession, monthSessions } from "@/lib/coach/sessions";
import { useCoachT } from "@/lib/coach/i18n";
import { pushCoachAnswer, pushCoachExcuse } from "@/lib/coach/sync";

const choices = [
  { answer: "yes", key: "sessions.attending" },
  { answer: "no", key: "sessions.notAttending" },
] as const satisfies readonly { answer: Answer; key: string }[];

// "08:00 PM" -> minutes, to keep the rows in time order
const minutes = (time: string) => {
  const [h, m, half] = time.split(/[: ]/);
  return ((Number(h) % 12) + (half === "PM" ? 12 : 0)) * 60 + Number(m);
};

export default function CoachSchedulePage() {
  const coach = useCurrentCoach();
  const { t, date, weekday, range, time: showTime } = useCoachT();
  const myGroups = useMyGroups(coach?.key);
  const answers = useAttendance(coach?.key);
  const excuses = useExcuses(coach?.key);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const today = startOfToday();
  const sessions = monthSessions(today, myGroups);

  // the current week, starting on Saturday
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - ((today.getDay() + 1) % 7)));
  const times = Array.from(new Set(myGroups.map((g) => g.start))).sort((a, b) => minutes(a) - minutes(b));

  // shown under a session the coach will not attend
  function excuseBox(s: DatedSession) {
    const excuse = excuses[s.id];

    if (excuse) {
      return (
        <div className="w-full rounded-xl bg-sky-50 p-3 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
          <Badge tone={excuse.status === "approved" ? "green" : excuse.status === "rejected" ? "red" : "gray"}>
            {t(excuse.status === "approved" ? "ex.approved" : excuse.status === "rejected" ? "ex.rejected" : "ex.pending")}
          </Badge>
          <p className="mt-2 text-gray-500 dark:text-slate-400">{excuse.reason}</p>
          {excuse.status === "rejected" && (
            <p className="mt-1 text-red-700 dark:text-red-400">{t("ex.penalty", { hours: PENALTY_HOURS })}</p>
          )}
        </div>
      );
    }

    if (!canSendExcuse(s)) {
      return (
        <p className="w-full rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/60 dark:text-red-300 dark:ring-1 dark:ring-red-900/60">
          {t("ex.tooLate", { notice: EXCUSE_NOTICE_HOURS, hours: PENALTY_HOURS })}
        </p>
      );
    }

    const reason = reasons[s.id] ?? "";
    return (
      <div className="w-full space-y-2 rounded-xl bg-sky-50 p-3 text-sm text-primary dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
        <label className="block font-semibold">
          {t("ex.label", { notice: EXCUSE_NOTICE_HOURS })}
          <textarea
            className="mt-1 w-full rounded-lg border border-sky-200 bg-white p-2 font-normal text-primary dark:border-slate-700 dark:bg-[#0f172a] dark:text-slate-100"
            rows={2}
            value={reason}
            onChange={(e) => setReasons((prev) => ({ ...prev, [s.id]: e.target.value }))}
          />
        </label>
        <p className="text-gray-500 dark:text-slate-400">
          {t("ex.hint", { hours: PENALTY_HOURS })}
        </p>
        <button
          type="button"
          className={btnPrimary}
          disabled={!reason.trim()}
          onClick={() => {
            if (!coach) return;
            submitExcuse(coach.key, s.id, reason.trim());
            void pushCoachExcuse(s.id, reason.trim());
          }}
        >
          {t("ex.send")}
        </button>
      </div>
    );
  }

  function list(title: string, items: DatedSession[]) {
    return (
      <Panel title={title}>
        {items.length === 0 && <p className="text-sm text-gray-400 dark:text-slate-500">{t("sessions.none")}</p>}

        <ul className="divide-y divide-sky-100 dark:divide-slate-800">
          {items.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="text-sm">
                <p className="font-bold text-primary dark:text-slate-100">{date(s.date)}</p>
                <p className="text-gray-500 dark:text-slate-400">
                  {range(s.group.start, s.group.end)} | <bdi>{s.group.location}</bdi>
                </p>
              </div>

              <div className="flex gap-2">
                {choices.map((c) => (
                  <button
                    key={c.answer}
                    type="button"
                    aria-pressed={answers[s.id] === c.answer}
                    onClick={() => {
                      if (!coach) return;
                      setAttendance(coach.key, s.id, c.answer);
                      void pushCoachAnswer(s.id, c.answer);
                    }}
                    className={answers[s.id] === c.answer ? btnPrimary : btnOutline}
                  >
                    {t(c.key)}
                  </button>
                ))}
              </div>

              {answers[s.id] === "no" && excuseBox(s)}
            </li>
          ))}
        </ul>
      </Panel>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("sessions.title")}
        description={t("sessions.desc")}
      />

      <Panel title={t("sessions.thisWeek")}>
        <div className="overflow-x-auto">
          <div className="grid min-w-[640px] grid-cols-[80px_repeat(7,minmax(0,1fr))] text-center text-sm text-primary dark:text-slate-100">
            <span />
            {week.map((day) => (
              <div
                key={day.getTime()}
                className={`rounded-t-xl py-2 ${day.getTime() === today.getTime() ? "bg-surface dark:bg-[#070d19] dark:ring-1 dark:ring-slate-800" : ""}`}
              >
                <p className="font-bold">{weekday(day.getDay())}</p>
                <p className="text-xs text-gray-400 dark:text-slate-500">{day.getDate()}</p>
              </div>
            ))}

            {times.map((time) => (
              <div key={time} className="contents">
                <span className="border-t border-sky-100 py-3 text-xs font-semibold text-gray-500 dark:border-slate-800 dark:text-slate-400">{showTime(time)}</span>
                {week.map((day) => (
                  <div key={day.getTime()} className="space-y-1 border-s border-t border-sky-100 p-1 dark:border-slate-800">
                    {myGroups
                      .filter((g) => g.start === time && g.weekday === day.getDay())
                      .map((g) => (
                        <p key={g.id} className="rounded-lg bg-surface px-1 py-1.5 text-xs font-semibold dark:bg-[#070d19] dark:text-slate-100 dark:ring-1 dark:ring-slate-800">
                          {g.location}
                        </p>
                      ))}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Panel>

      {list(t("sessions.upcoming"), sessions.filter((s) => s.date >= today))}
      {list(t("sessions.past"), sessions.filter((s) => s.date < today).reverse())}
    </div>
  );
}
