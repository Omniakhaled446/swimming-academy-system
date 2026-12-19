"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import EmptyState from "@/components/shared/EmptyState";
import { useToast } from "@/components/shared/Toast";
import { useToday } from "@/features/academy/store";
import { GROUPS, groupLabel } from "@/components/swimmer/swimmerData";
import { EXCUSE_NOTICE_HOURS, PENALTY_HOURS } from "@/lib/coach/excuses";
import { formatDate, formatDateTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase/client";

// What the coaches and the swimmers answered in their portals:
//  - coach: attending / not attending, and the excuse for a session he will not attend
//  - swimmer: coming / can't come
// The Admin decides on each excuse here. Rule: an absence is free only when the excuse was
// sent at least 24 hours before the session AND the Admin accepted it; otherwise 2 hours
// are deducted. (The same rule the coach sees in his own portal.)

const REFRESH_MS = 15_000;

type ExcuseStatus = "pending" | "approved" | "rejected";
type Filter = "all" | "pending" | "deducted";

interface CoachRow {
  id: string;
  coach_profile_id: string;
  session_date: string;
  group_id: number;
  starts_at: string;
  answer: "yes" | "no";
  excuse_reason: string | null;
  excuse_submitted_at: string | null;
  excuse_status: ExcuseStatus | null;
}

interface SwimmerRow {
  id: string;
  swimmer_profile_id: string;
  session_date: string;
  group_id: number;
  response: "confirmed" | "declined";
}

type CoachState = "attending" | "free" | "pending" | "deducted";

const HOUR_MS = 3600 * 1000;

function sentOnTime(row: CoachRow) {
  if (!row.excuse_submitted_at) return false;
  return new Date(row.starts_at).getTime() - new Date(row.excuse_submitted_at).getTime() >= EXCUSE_NOTICE_HOURS * HOUR_MS;
}

// Same rule as deductedSessions() in the coach portal.
function coachState(row: CoachRow): CoachState {
  if (row.answer === "yes") return "attending";
  if (!row.excuse_status) return "deducted";
  if (row.excuse_status === "pending") return "pending";
  return row.excuse_status === "approved" && sentOnTime(row) ? "free" : "deducted";
}

function Pill({ tone, children }: { tone: "green" | "red" | "amber" | "gray"; children: ReactNode }) {
  const tones = {
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    red: "bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    gray: "bg-gray-100 text-gray-600 dark:bg-slate-800 dark:text-slate-300",
  };
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

const th = "px-3 py-2 text-start text-xs font-semibold text-gray-500 dark:text-slate-400";
const td = "px-3 py-3 align-top text-sm text-gray-700 dark:text-slate-200";

function monthRange(month: string) {
  const [year, mon] = month.split("-").map(Number);
  const last = new Date(year, mon, 0).getDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}

export default function PortalAttendancePanel() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const today = useToday();

  const [month, setMonth] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const selectedMonth = month ?? today.slice(0, 7);

  const [coachRows, setCoachRows] = useState<CoachRow[]>([]);
  const [swimmerRows, setSwimmerRows] = useState<SwimmerRow[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  const reload = useCallback(() => setRefreshKey((current) => current + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoadError(false);
      try {
        const supabase = getSupabase();
        const { from, to } = monthRange(selectedMonth);

        const [coaches, swimmers] = await Promise.all([
          supabase
            .from("coach_session_attendance")
            .select("id, coach_profile_id, session_date, group_id, starts_at, answer, excuse_reason, excuse_submitted_at, excuse_status")
            .gte("session_date", from)
            .lte("session_date", to)
            .order("session_date", { ascending: true })
            .order("starts_at", { ascending: true }),
          supabase
            .from("swimmer_session_responses")
            .select("id, swimmer_profile_id, session_date, group_id, response")
            .gte("session_date", from)
            .lte("session_date", to)
            .order("session_date", { ascending: true }),
        ]);
        if (coaches.error) throw coaches.error;
        if (swimmers.error) throw swimmers.error;

        const coachData = (coaches.data ?? []) as CoachRow[];
        const swimmerData = (swimmers.data ?? []) as SwimmerRow[];

        const ids = [
          ...new Set([
            ...coachData.map((row) => row.coach_profile_id),
            ...swimmerData.map((row) => row.swimmer_profile_id),
          ]),
        ];
        const found: Record<string, string> = {};
        if (ids.length > 0) {
          const { data: profiles, error } = await supabase.from("profiles").select("id, full_name").in("id", ids);
          if (error) throw error;
          for (const profile of profiles ?? []) found[profile.id as string] = profile.full_name as string;
        }

        if (!active) return;
        setCoachRows(coachData);
        setSwimmerRows(swimmerData);
        setNames(found);
      } catch (error) {
        console.error("Could not load coach and swimmer attendance", error);
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [selectedMonth, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(reload, REFRESH_MS);
    window.addEventListener("focus", reload);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  const decide = async (row: CoachRow, status: "approved" | "rejected") => {
    setBusyId(row.id);
    try {
      const { error } = await getSupabase().rpc("admin_decide_excuse", { p_id: row.id, p_status: status });
      if (error) throw error;
      toast.success(t("portalAtt.decided"));
      reload();
    } catch (error) {
      console.error("Could not save the excuse decision", error);
      toast.error(t("portalAtt.decideFailed"));
    } finally {
      setBusyId(null);
    }
  };

  const sessionText = (groupId: number) => {
    const group = GROUPS.find((g) => g.id === groupId);
    return group ? groupLabel(group, language) : String(groupId);
  };

  const visibleCoachRows = coachRows.filter((row) => {
    const state = coachState(row);
    if (filter === "pending") return state === "pending";
    if (filter === "deducted") return state === "deducted";
    return true;
  });

  const statusPill = (row: CoachRow) => {
    const state = coachState(row);
    if (state === "attending") return <Pill tone="green">{t("portalAtt.attending")}</Pill>;
    if (state === "free") return <Pill tone="amber">{t("portalAtt.excuseApproved")}</Pill>;
    if (state === "pending") return <Pill tone="gray">{t("portalAtt.excusePending")}</Pill>;
    if (row.excuse_status === "approved") return <Pill tone="red">{t("portalAtt.excuseApprovedLate")}</Pill>;
    if (row.excuse_status === "rejected") return <Pill tone="red">{t("portalAtt.excuseRejected")}</Pill>;
    return <Pill tone="red">{t("portalAtt.noExcuse")}</Pill>;
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-[14rem_18rem] sm:items-end">
        <Input
          type="month"
          label={t("portalAtt.month")}
          value={selectedMonth}
          onChange={(e) => e.target.value && setMonth(e.target.value)}
        />
        <Select
          label={t("portalAtt.show")}
          placeholder={null}
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          options={[
            { value: "all", label: t("portalAtt.filterAll") },
            { value: "pending", label: t("portalAtt.filterPending") },
            { value: "deducted", label: t("portalAtt.filterDeducted") },
          ]}
        />
      </div>

      {loadError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-danger dark:text-rose-400">{t("portalAtt.loadFailed")}</p>
          <Button variant="outline" onClick={reload}>
            {t("portalAtt.retry")}
          </Button>
        </div>
      ) : loading ? (
        <p role="status" className="text-sm text-gray-500 dark:text-slate-400">
          {t("portalAtt.loading")}
        </p>
      ) : (
        <>
          <section className="space-y-3">
            <div>
              <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("portalAtt.coachesTitle")}</h2>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                {t("portalAtt.coachesHint", { notice: EXCUSE_NOTICE_HOURS, hours: PENALTY_HOURS })}
              </p>
            </div>

            {visibleCoachRows.length === 0 ? (
              <EmptyState title={t("portalAtt.empty")} description="" />
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <table className="w-full min-w-[56rem]">
                  <thead className="border-b border-gray-100 dark:border-slate-800">
                    <tr>
                      <th className={th}>{t("portalAtt.colCoach")}</th>
                      <th className={th}>{t("portalAtt.colSession")}</th>
                      <th className={th}>{t("portalAtt.colStatus")}</th>
                      <th className={th}>{t("portalAtt.colExcuse")}</th>
                      <th className={th}>{t("portalAtt.colDeduction")}</th>
                      <th className={th}>{t("portalAtt.colDecision")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                    {visibleCoachRows.map((row) => {
                      const state = coachState(row);
                      const hasExcuse = row.excuse_status !== null;
                      return (
                        <tr key={row.id}>
                          <td className={`${td} font-semibold text-primary dark:text-slate-100`}>
                            {names[row.coach_profile_id] ?? "—"}
                          </td>
                          <td className={td}>
                            <p className="font-medium">{formatDate(row.session_date, language)}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">{sessionText(row.group_id)}</p>
                          </td>
                          <td className={td}>{statusPill(row)}</td>
                          <td className={td}>
                            {hasExcuse ? (
                              <>
                                <p className="whitespace-pre-wrap">{row.excuse_reason}</p>
                                <p className="mt-1 text-xs text-gray-500 dark:text-slate-400">
                                  {row.excuse_submitted_at && formatDateTime(row.excuse_submitted_at, language)}
                                  {" · "}
                                  {sentOnTime(row)
                                    ? t("portalAtt.onTime")
                                    : t("portalAtt.late", { hours: EXCUSE_NOTICE_HOURS })}
                                </p>
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className={td}>
                            {state === "deducted" ? (
                              <Pill tone="red">{t("portalAtt.deducted", { hours: PENALTY_HOURS })}</Pill>
                            ) : state === "pending" ? (
                              <span className="text-xs text-gray-500 dark:text-slate-400">{t("portalAtt.afterDecision")}</span>
                            ) : (
                              <span className="text-xs text-gray-500 dark:text-slate-400">{t("portalAtt.noDeduction")}</span>
                            )}
                          </td>
                          <td className={td}>
                            {hasExcuse ? (
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  disabled={busyId === row.id || row.excuse_status === "approved"}
                                  onClick={() => decide(row, "approved")}
                                >
                                  {t("portalAtt.accept")}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  disabled={busyId === row.id || row.excuse_status === "rejected"}
                                  onClick={() => decide(row, "rejected")}
                                >
                                  {t("portalAtt.reject")}
                                </Button>
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {filter === "all" && (
            <section className="space-y-3">
              <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("portalAtt.swimmersTitle")}</h2>

              {swimmerRows.length === 0 ? (
                <EmptyState title={t("portalAtt.empty")} description="" />
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <table className="w-full min-w-[32rem]">
                    <thead className="border-b border-gray-100 dark:border-slate-800">
                      <tr>
                        <th className={th}>{t("portalAtt.colSwimmer")}</th>
                        <th className={th}>{t("portalAtt.colSession")}</th>
                        <th className={th}>{t("portalAtt.colStatus")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                      {swimmerRows.map((row) => (
                        <tr key={row.id}>
                          <td className={`${td} font-semibold text-primary dark:text-slate-100`}>
                            {names[row.swimmer_profile_id] ?? "—"}
                          </td>
                          <td className={td}>
                            <p className="font-medium">{formatDate(row.session_date, language)}</p>
                            <p className="text-xs text-gray-500 dark:text-slate-400">{sessionText(row.group_id)}</p>
                          </td>
                          <td className={td}>
                            {row.response === "confirmed" ? (
                              <Pill tone="green">{t("portalAtt.swConfirmed")}</Pill>
                            ) : (
                              <Pill tone="red">{t("portalAtt.swDeclined")}</Pill>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
