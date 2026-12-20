"use client";

import Link from "next/link";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { startOfToday } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { Badge, PageHeader, Panel, StatCard, TableWrap, btnOutline, btnPrimary, td, th } from "@/components/swimmer/ui";

export default function MySessionsPage() {
  const { ready, subscription, responses, attendance, respond, clearResponse } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;

  if (!ready) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">{t("common.loading")}</p></SwimmerLayout>;

  if (!subscription) {
    return (
      <SwimmerLayout>
        <div className="space-y-6">
          <PageHeader title={t("sp.sess.title")} description={t("sp.sess.bookedAppear")} />
          <Panel>
            <p className="text-primary dark:text-slate-100">{t("sp.sess.none")}</p>
            <Link href="/swimmer/subscription" className={`${btnPrimary} mt-4 inline-block`}>{t("sp.chooseUpgrade")}</Link>
          </Panel>
        </div>
      </SwimmerLayout>
    );
  }

  const sessions = sessionsForSubscription(subscription).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const lastId = sessions[sessions.length - 1]?.id;
  const today = startOfToday();
  const attended = sessions.filter((s) => attendance[s.id] === "attended").length;
  const left = Math.max(subscription.packageSessions - attended, 0);
  const upcoming = sessions.filter((s) => sessionDate(s) >= today && !attendance[s.id]);
  const past = sessions.filter((s) => sessionDate(s) < today || attendance[s.id]);

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <PageHeader
          title={t("sp.sess.title")}
          description={t("sp.validUntilDate", { date: x.fmtShort(validUntil(subscription)) })}
        />

        <div className="grid grid-cols-3 gap-4">
          <StatCard icon="card" label={t("sp.package")} value={subscription.packageSessions} />
          <StatCard icon="check" label={t("status.attended")} value={attended} />
          <StatCard icon="clock" label={t("sp.sess.left")} value={left} />
        </div>

        <h2 className="font-bold text-primary dark:text-slate-100">{t("sp.sess.upcoming")}</h2>
        <TableWrap>
          <thead><tr><th className={th}>{t("sp.col.date")}</th><th className={th}>{t("sp.col.time")}</th><th className={th}>{t("sp.col.group")}</th><th className={th}>{t("sp.col.status")}</th><th className={th} /></tr></thead>
          <tbody>
            {upcoming.length === 0 && <tr><td className={td} colSpan={5}>{t("sp.sess.noUpcoming")}</td></tr>}
            {upcoming.map((s) => {
              const r = responses[s.id];
              return (
                <tr key={s.id}>
                  <td className={td}>{x.fmtDate(sessionDate(s))}</td>
                  <td className={td}>{x.timeRange(s)}</td>
                  <td className={td}>{x.location(s.location)}</td>
                  <td className={td}>
                    <Badge tone={r === "confirmed" ? "green" : r === "declined" ? "red" : "amber"}>
                      {r === "confirmed" ? t("sp.confirmed") : r === "declined" ? t("sp.cantCome") : t("sp.sess.awaitingConf")}
                    </Badge>
                  </td>
                  <td className={`${td} space-x-2 whitespace-nowrap`}>
                    {!r && (<>
                      <button className={btnPrimary} onClick={() => respond(s.id, "confirmed")}>{t("sp.confirm")}</button>
                      <button className={btnOutline} onClick={() => respond(s.id, "declined")}>{t("sp.cantCome")}</button>
                    </>)}
                    {r && <button className={btnOutline} onClick={() => clearResponse(s.id)}>{t("sp.change")}</button>}
                    {s.id === lastId && <Badge tone="blue">{t("sp.lastSession")}</Badge>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>

        <h2 className="font-bold text-primary dark:text-slate-100">{t("sp.sess.past")}</h2>
        <TableWrap>
          <thead><tr><th className={th}>{t("sp.col.date")}</th><th className={th}>{t("sp.col.time")}</th><th className={th}>{t("sp.col.group")}</th><th className={th}>{t("sp.col.attendance")}</th></tr></thead>
          <tbody>
            {past.length === 0 && <tr><td className={td} colSpan={4}>{t("sp.sess.noPast")}</td></tr>}
            {past.map((s) => {
              const a = attendance[s.id];
              return (
                <tr key={s.id}>
                  <td className={td}>{x.fmtDate(sessionDate(s))}</td>
                  <td className={td}>{x.timeRange(s)}</td>
                  <td className={td}>{x.location(s.location)}</td>
                  <td className={td}>
                    <Badge tone={a === "attended" ? "green" : a === "absent" ? "red" : "gray"}>
                      {a === "attended" ? t("status.attended") : a === "absent" ? t("status.absent") : t("sp.sess.notRecorded")}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
        <p className="text-sm text-gray-500 dark:text-slate-400">{t("sp.sess.footer")}</p>
      </div>
    </SwimmerLayout>
  );
}
