"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { buildSessions, fmtDate, fmtShort, startOfToday, validUntil } from "@/components/swimmer/swimmerData";
import { Badge, PageHeader, Panel, TableWrap, btnOutline, btnPrimary, td, th } from "@/components/swimmer/ui";

export default function MySessionsPage() {
  const { ready, subscription, responses, attendance, respond, clearResponse } = useSwimmerProfile();

  if (!ready) return <SwimmerLayout><p className="text-gray-500">Loading...</p></SwimmerLayout>;

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title="My Sessions" description="Your booked sessions will appear here" />
          <Panel>
            <p className="text-[#0a3d62]">You have no sessions yet.</p>
            <Link href="/swimmer/subscription" className={`${btnPrimary} mt-4 inline-block`}>Choose a package</Link>
          </Panel>
        </div>
      </SwimmerLayout>
    );
  }

  const sessions = buildSessions(subscription);
  const today = startOfToday();
  const attended = sessions.filter((s) => attendance[s.id] === "attended").length;
  const left = Math.max(subscription.packageSessions - attended, 0);
  const upcoming = sessions.filter((s) => s.date >= today && !attendance[s.id]);
  const past = sessions.filter((s) => s.date < today || attendance[s.id]);

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader
          title="My Sessions"
          description={`Package: ${subscription.packageSessions} sessions | ${left} left | valid until ${fmtShort(validUntil(subscription))}`}
        />

        <h2 className="font-bold text-[#0a3d62]">Upcoming</h2>
        <TableWrap>
          <thead><tr><th className={th}>Date</th><th className={th}>Time</th><th className={th}>Group</th><th className={th}>Status</th><th className={th} /></tr></thead>
          <tbody>
            {upcoming.length === 0 && <tr><td className={td} colSpan={5}>No upcoming sessions.</td></tr>}
            {upcoming.map((s) => {
              const r = responses[s.id];
              return (
                <tr key={s.id}>
                  <td className={td}>{fmtDate(s.date)}</td>
                  <td className={td}>{s.group.start} - {s.group.end}</td>
                  <td className={td}>{s.group.location} | {s.group.level}</td>
                  <td className={td}>
                    <Badge tone={r === "confirmed" ? "green" : r === "declined" ? "red" : "amber"}>
                      {r === "confirmed" ? "Confirmed" : r === "declined" ? "Can't come" : "Awaiting confirmation"}
                    </Badge>
                  </td>
                  <td className={`${td} space-x-2 whitespace-nowrap`}>
                    {!r && (<>
                      <button className={btnPrimary} onClick={() => respond(s.id, "confirmed")}>Confirm</button>
                      <button className={btnOutline} onClick={() => respond(s.id, "declined")}>Can&apos;t come</button>
                    </>)}
                    {r && <button className={btnOutline} onClick={() => clearResponse(s.id)}>Change</button>}
                    {s.isLast && <Badge tone="blue">Last session</Badge>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>

        <h2 className="font-bold text-[#0a3d62]">Past sessions</h2>
        <TableWrap>
          <thead><tr><th className={th}>Date</th><th className={th}>Time</th><th className={th}>Group</th><th className={th}>Attendance</th></tr></thead>
          <tbody>
            {past.length === 0 && <tr><td className={td} colSpan={4}>No past sessions yet.</td></tr>}
            {past.map((s) => {
              const a = attendance[s.id];
              return (
                <tr key={s.id}>
                  <td className={td}>{fmtDate(s.date)}</td>
                  <td className={td}>{s.group.start} - {s.group.end}</td>
                  <td className={td}>{s.group.location} | {s.group.level}</td>
                  <td className={td}>
                    <Badge tone={a === "attended" ? "green" : a === "absent" ? "red" : "gray"}>
                      {a === "attended" ? "Attended" : a === "absent" ? "Absent" : "Not recorded"}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        <p className="text-sm text-gray-500">
          Attendance values: Attended / Absent / Not recorded. Missed a session? Ask for a makeup from the Makeup Request page.
        </p>
      </div>
    </SwimmerLayout>
  );
}