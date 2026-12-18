"use client";

import Link from "next/link";
import { useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, fmtDate, fmtShort, parseISO, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { fmtTimeRange, sessionDate, sessionsForSubscription } from "@/lib/academy/sessions";
import { Badge, PageHeader, Panel, TableWrap, btnOutline, btnPrimary, inputCls, td, th } from "@/components/swimmer/ui";

const tone = { pending: "amber", approved: "green", rejected: "red", cancelled: "gray" } as const;
const statusLabel = { pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled" } as const;

export default function MakeupRequestPage() {
  const { ready, subscription, responses, attendance, makeups, addMakeup } = useSwimmerProfile();
  const [selectedId, setSelectedId] = useState("");
  const [notice, setNotice] = useState("");

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">Loading...</p></SwimmerLayout>;

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title="Request a makeup" description="You need a subscription before you can ask for a makeup" />
          <Panel>
            <Link href="/swimmer/subscription" className={`${btnPrimary} inline-block`}>Choose a package</Link>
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
    attendance[s.id] === "absent" ? "Absent" : responses[s.id] === "declined" ? "Can't come" : sessionDate(s) < today ? "Missed" : "Upcoming";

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
    setNotice(`Request sent for ${fmtDate(slot.date)}. Admin will accept or reject it.`);
  };

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader
          title="Request a makeup"
          description="Choose another date and group in the same month as the session"
        />

        {notice && (
          <p role="status" className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-900/60">
            {notice}
          </p>
        )}

        <label className="block text-sm font-semibold text-primary dark:text-slate-200">
          1. Session to make up
          <select
            className={`${inputCls} mt-1 font-normal`}
            value={missed?.id ?? ""}
            disabled={options.length === 0}
            onChange={(e) => { setNotice(""); setSelectedId(e.target.value); }}
          >
            {options.length === 0 && <option value="">No sessions available</option>}
            {options.map((s) => (
              <option key={s.id} value={s.id}>
                {fmtDate(sessionDate(s))} | {s.location} | {fmtTimeRange(s)} | {statusOf(s)}
              </option>
            ))}
          </select>
        </label>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">2. Choose a new date and group</h2>
          <TableWrap>
            <thead>
              <tr>
                <th className={th}>Date</th><th className={th}>Location</th><th className={th}>Time</th><th className={th} />
              </tr>
            </thead>
            <tbody>
              {slots.length === 0 && (
                <tr>
                  <td className={td} colSpan={4}>
                    {missed ? "No dates left in this month. Try another session or ask Admin." : "Choose a session first."}
                  </td>
                </tr>
              )}
              {slots.map((s) => (
                <tr key={`${s.group.id}-${toISO(s.date)}`}>
                  <td className={td}>{fmtDate(s.date)}</td>
                  <td className={td}>{s.group.location}</td>
                  <td className={td}>{s.group.start} - {s.group.end}</td>
                  <td className={td}><button className={btnOutline} onClick={() => request(s)}>Request</button></td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>

        <div>
          <h2 className="mb-2 font-bold text-primary dark:text-slate-100">My requests</h2>
          <TableWrap>
            <thead>
              <tr><th className={th}>Missed session</th><th className={th}>Makeup session</th><th className={th}>Sent on</th><th className={th}>Status</th></tr>
            </thead>
            <tbody>
              {makeups.length === 0 && <tr><td className={td} colSpan={4}>You haven&apos;t sent any requests yet.</td></tr>}
              {makeups.map((m) => {
                const g = GROUPS.find((x) => x.id === m.groupId);
                return (
                  <tr key={m.id}>
                    <td className={td}>{fmtDate(parseISO(m.missedDate))}</td>
                    <td className={td}>
                      {fmtDate(parseISO(m.date))}
                      {g && <span className="block text-gray-500 dark:text-slate-400">{g.location} | {g.start} - {g.end}</span>}
                    </td>
                    <td className={td}>{fmtShort(parseISO(m.sentOn))}</td>
                    <td className={td}><Badge tone={tone[m.status]}>{statusLabel[m.status]}</Badge></td>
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
