"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, parseISO, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription } from "@/lib/academy/sessions";
import { useAuth } from "@/features/auth/session";
import { getSupabase } from "@/lib/supabase/client";
import type { TranslationKey } from "@/lib/i18n";
import { Badge, PageHeader, Panel, TableWrap, btnOutline, btnPrimary, inputCls, td, th } from "@/components/swimmer/ui";

const tone = { pending: "amber", approved: "green", rejected: "red", cancelled: "gray" } as const;
const statusKey: Record<keyof typeof tone, TranslationKey> = {
  pending: "status.pending",
  approved: "status.approved",
  rejected: "status.rejected",
  cancelled: "status.cancelled",
};

interface PortalMakeupRequest {
  id: string;
  missed_session_key: string;
  missed_session_date: string;
  missed_group_id: number;
  requested_session_date: string;
  requested_group_id: number;
  status: keyof typeof tone;
  created_at: string;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string" &&
    error.message
  ) {
    return error.message;
  }
  return fallback;
}

export default function MakeupRequestPage() {
  const { ready, subscription, responses, attendance, makeups } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;
  const auth = useAuth();
  const [selectedId, setSelectedId] = useState("");
  // the date of the last request, not its text: the message is translated when it is shown
  const [sentDate, setSentDate] = useState("");
  const [requests, setRequests] = useState<PortalMakeupRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const swimmerProfileId =
    auth.status === "authenticated" && auth.session.role === "swimmer"
      ? auth.session.id
      : undefined;

  useEffect(() => {
    if (!swimmerProfileId) {
      setRequestsLoading(false);
      return;
    }

    let active = true;
    const loadRequests = async () => {
      setRequestsLoading(true);
      setRequestsError(false);
      try {
        const { data, error } = await getSupabase()
          .from("portal_makeup_requests")
          .select("id, missed_session_key, missed_session_date, missed_group_id, requested_session_date, requested_group_id, status, created_at")
          .eq("swimmer_profile_id", swimmerProfileId)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (active) setRequests((data ?? []) as PortalMakeupRequest[]);
      } catch (error) {
        console.error("Could not load swimmer makeup requests", error);
        if (active) {
          setRequestsError(true);
          setRequests([]);
        }
      } finally {
        if (active) setRequestsLoading(false);
      }
    };

    void loadRequests();
    const timer = window.setInterval(() => void loadRequests(), 15_000);
    window.addEventListener("focus", loadRequests);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadRequests);
    };
  }, [swimmerProfileId, refresh]);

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
  const activeMakeups = requests.filter((m) => m.status === "pending" || m.status === "approved");
  const alreadyRequested = new Set(activeMakeups.map((m) => m.missed_session_key));
  const takenDays = new Set(activeMakeups.map((m) => m.requested_session_date));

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

  const request = async (slot: (typeof slots)[number]) => {
    if (!missed) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const { error } = await getSupabase().rpc("submit_portal_makeup_request", {
        p_missed_session_key: missed.id,
        p_missed_session_date: toISO(sessionDate(missed)),
        p_missed_group_id: missed.slotId,
        p_requested_session_date: toISO(slot.date),
        p_requested_group_id: slot.group.id,
      });
      if (error) throw error;
      setSelectedId("");
      setSentDate(toISO(slot.date));
      setRefresh((value) => value + 1);
    } catch (error) {
      console.error("Could not submit swimmer makeup request", error);
      setSubmitError(getErrorMessage(error, t("sp.mk.sendError")));
    } finally {
      setSubmitting(false);
    }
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
        {makeups.length > 0 && (
          <p role="note" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            {t("sp.mk.localWarning")}
          </p>
        )}
        {submitError && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">
            {submitError}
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
                  <td className={td}>
                    <button className={btnOutline} disabled={!swimmerProfileId || submitting || requestsLoading} onClick={() => void request(s)}>
                      {t("sp.mk.request")}
                    </button>
                  </td>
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
              {requestsError && <tr><td className={`${td} text-red-700 dark:text-red-300`} colSpan={4}>{t("sp.mk.loadError")}</td></tr>}
              {!requestsError && requests.length === 0 && (
                <tr><td className={td} colSpan={4}>{requestsLoading ? t("common.loading") : t("sp.mk.noRequests")}</td></tr>
              )}
              {requests.map((m) => {
                const g = GROUPS.find((gr) => gr.id === m.requested_group_id);
                const missedGroup = GROUPS.find((gr) => gr.id === m.missed_group_id);
                return (
                  <tr key={m.id}>
                    <td className={td}>
                      {x.fmtDate(parseISO(m.missed_session_date))}
                      {missedGroup && <span className="block text-gray-500 dark:text-slate-400">{x.location(missedGroup.location)} | {x.time(missedGroup.start)} - {x.time(missedGroup.end)}</span>}
                    </td>
                    <td className={td}>
                      {x.fmtDate(parseISO(m.requested_session_date))}
                      {g && <span className="block text-gray-500 dark:text-slate-400">{x.location(g.location)} | {x.time(g.start)} - {x.time(g.end)}</span>}
                    </td>
                    <td className={td}>{x.fmtShort(parseISO(m.created_at.slice(0, 10)))}</td>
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
