"use client";

import Link from "next/link";
import { useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, parseISO, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription } from "@/lib/academy/sessions";
import type { TranslationKey } from "@/lib/i18n";
import { Badge, PageHeader, Panel, TableWrap, btnOutline, btnPrimary, inputCls, td, th } from "@/components/swimmer/ui";

const tone = { pending: "amber", approved: "green", rejected: "red", cancelled: "gray" } as const;
const statusKey: Record<keyof typeof tone, TranslationKey> = {
  pending: "status.pending",
  approved: "status.approved",
  rejected: "status.rejected",
  cancelled: "status.cancelled",
};

export default function MakeupRequestPage() {
  const { ready, subscription, responses, attendance, makeups, addMakeup } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;
  const [selectedId, setSelectedId] = useState("");
  // the date of the last request, not its text: the message is translated when it is shown
  const [sentDate, setSentDate] = useState("");

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title={t("sp.mk.title")} description={t("sp.mk.needSub")} />
          <Panel>
            <Link href="/swimmer/subscription" className={`${btnPrimary} inline-block`}>{t("sp.chooseUpgrade")}</Link>
          </Panel>
        </div>
      </SwimmerLayout>
    );
  }

  const today = startOfToday();
  const sessions = sessionsForSubscription(subscription);
  const sessionDays = new Set(sessions.map((s) => toISO(sessionDate(s))));
  const activeMakeups = makeups.filter((m) => m.status === "pending" || m.status === "approved");
  const alreadyRequested = new Set(activeMakeups.map((m) => m.sessionId));
  const takenDays = new Set(activeMakeups.map((m) => m.date)); // days that already have a request

  // sessions she can still move: not attended and without an active request
  const options = sessions.filter((s) => attendance[s.id] !== "attended" && !alreadyRequested.has(s.id));
  const missed = options.find((s) => s.id === selectedId) ?? options[0];

  const statusOf = (s: (typeof sessions)[number]) =>
    attendance[s.id] === "absent"
      ? t("status.absent")
      : responses[s.id] === "declined"
        ? t("sp.cantCome")
        : sessionDate(s) < today
          ? t("sp.mk.missed")
          : t("sp.sess.upcoming");

  // every group, on every matching day of the same month as the chosen session (from today on)
  const slots: { group: (typeof GROUPS)[number]; date: Date }[] = [];
  if (missed) {
    const missedDay = sessionDate(missed);
    const y = missedDay.getFullYear();
    const m = missedDay.getMonth();
    const lastDay = new Date(y, m + 1, 0).getDate();
    for (const g of GROUPS) {
      for (let day = 1; day <= lastDay; day++) {
        const d = new Date(y, m, day);
        const iso = toISO(d);
        if (d.getDay() !== g.weekday || d < today || sessionDays.has(iso) || takenDays.has(iso)) continue;
        slots.push({ group: g, date: d });
      }
    }
    slots.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  const request = (slot: (typeof slots)[number]) => {
    if (!missed) return;
    addMakeup({
      id: `${missed.id}>${toISO(slot.date)}-${slot.group.id}`,
      sessionId: missed.id,
      missedDate: toISO(sessionDate(missed)),
      groupId: slot.group.id,
      date: toISO(slot.date),
      sentOn: toISO(new Date()),
      status: "pending",
    }); // TODO: POST to your API; Admin receives it as a notification
    setSelectedId("");
    setSentDate(toISO(slot.date));
  };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader title={t("sp.mk.title")} description={t("sp.mk.desc")} />

        {sentDate && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-900/60">
            {t("sp.mk.sent", { date: x.fmtDate(parseISO(sentDate)) })}
          </p>
        )}

        <label className="block text-sm font-semibold text-primary dark:text-slate-200">
          {t("sp.mk.step1")}
          <select
            className={`${inputCls} mt-1 font-normal`}
            value={missed?.id ?? ""}
            disabled={options.length === 0}
            onChange={(e) => { setSentDate(""); setSelectedId(e.target.value); }}
          >
            {options.length === 0 && <option value="">{t("sp.mk.noneAvail")}</option>}
            {options.map((s) => (
              <option key={s.id} value={s.id}>
                {x.fmtDate(sessionDate(s))} | {x.location(s.location)} | {x.timeRange(s)} | {statusOf(s)}
              </option>
            ))}
          </select>
        </label>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">{t("sp.mk.step2")}</h2>
          <TableWrap>
            <thead>
              <tr>
                <th className={th}>{t("sp.col.date")}</th><th className={th}>{t("sp.col.location")}</th><th className={th}>{t("sp.col.time")}</th><th className={th} />
              </tr>
            </thead>
            <tbody>
              {slots.length === 0 && (
                <tr>
                  <td className={td} colSpan={4}>
                    {missed ? t("sp.mk.noDates") : t("sp.mk.chooseFirst")}
                  </td>
                </tr>
              )}
              {slots.map((s) => (
                <tr key={`${s.group.id}-${toISO(s.date)}`}>
                  <td className={td}>{x.fmtDate(s.date)}</td>
                  <td className={td}>{x.location(s.group.location)}</td>
                  <td className={td}>{x.time(s.group.start)} - {x.time(s.group.end)}</td>
                  <td className={td}><button className={btnOutline} onClick={() => request(s)}>{t("sp.mk.request")}</button></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">{t("sp.mk.myRequests")}</h2>
          <TableWrap>
            <thead>
              <tr><th className={th}>{t("sp.mk.missedSession")}</th><th className={th}>{t("sp.mk.makeupSession")}</th><th className={th}>{t("sp.mk.sentOn")}</th><th className={th}>{t("sp.col.status")}</th></tr>
            </thead>
            <tbody>
              {makeups.length === 0 && <tr><td className={td} colSpan={4}>{t("sp.mk.noRequests")}</td></tr>}
              {makeups.map((m) => {
                const g = GROUPS.find((gr) => gr.id === m.groupId);
                return (
                  <tr key={m.id}>
                    <td className={td}>{x.fmtDate(parseISO(m.missedDate))}</td>
                    <td className={td}>
                      {x.fmtDate(parseISO(m.date))}
                      {g && <span className="block text-gray-500 dark:text-slate-400">{x.location(g.location)} | {x.time(g.start)} - {x.time(g.end)}</span>}
                    </td>
                    <td className={td}>{x.fmtShort(parseISO(m.sentOn))}</td>
                    <td className={td}><Badge tone={tone[m.status]}>{t(statusKey[m.status])}</Badge></td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        </div>
      </div>
    </SwimmerLayout>
  );
}
