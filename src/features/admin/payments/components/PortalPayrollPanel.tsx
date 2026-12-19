"use client";

import { useCallback, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import DataTable, { type Column } from "@/components/shared/DataTable";
import StatCard from "@/components/shared/StatCard";
import { GROUPS } from "@/components/swimmer/swimmerData";
import { EXCUSE_NOTICE_HOURS, PENALTY_HOURS } from "@/lib/coach/excuses";
import { isValidMonthKey, monthRange, round2 } from "@/lib/dates";
import { formatMonth, formatNumber } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase/client";
import { useToday } from "@/features/academy/store";
import { calculateCoachPayroll, type CoachAttendance } from "../payroll";

interface CoachProfile {
  id: string;
  full_name: string;
  is_active: boolean;
}

interface PortalPayrollRow {
  coachId: string;
  coachName: string;
  attendedHours: number;
  deductedHours: number;
  payableHours: number;
  amount: number;
}

const REFRESH_MS = 15_000;

function sessionHours(groupId: number) {
  const group = GROUPS.find((item) => item.id === groupId);
  if (!group) throw new Error(`Unknown coach group: ${groupId}`);
  const toMinutes = (label: string) => {
    const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(label);
    if (!match) throw new Error(`Invalid group time: ${label}`);
    const [, hourText, minuteText, period] = match;
    let hour = Number(hourText);
    const minute = Number(minuteText);
    if (hour < 1 || hour > 12 || minute > 59) throw new Error(`Invalid group time: ${label}`);
    if (period.toUpperCase() === "AM") hour = hour === 12 ? 0 : hour;
    else hour = hour === 12 ? 12 : hour + 12;
    return hour * 60 + minute;
  };
  const duration = toMinutes(group.end) - toMinutes(group.start);
  if (duration <= 0) throw new Error(`Invalid duration for coach group ${groupId}`);
  return round2(duration / 60);
}

export default function PortalPayrollPanel() {
  const { t, language } = useTranslation();
  const today = useToday();
  const [monthInput, setMonthInput] = useState<string | null>(null);
  const [rows, setRows] = useState<PortalPayrollRow[]>([]);
  const [rate, setRate] = useState(0);
  const [currency, setCurrency] = useState("EGP");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const month = monthInput && isValidMonthKey(monthInput) ? monthInput : today.slice(0, 7);
  const { start, end } = monthRange(month);
  const reload = useCallback(() => setRefreshKey((current) => current + 1), []);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = getSupabase();
        const [profilesResult, attendanceResult, settingsResult] = await Promise.all([
          supabase.from("profiles").select("id, full_name, is_active").eq("role", "coach"),
          supabase
            .from("coach_session_attendance")
            .select("id, coach_profile_id, session_date, group_id, starts_at, answer, excuse_submitted_at, excuse_status")
            .gte("session_date", start)
            .lte("session_date", end),
          supabase.from("academy_settings").select("default_session_rate, currency_code").limit(1).maybeSingle(),
        ]);
        if (profilesResult.error) throw profilesResult.error;
        if (attendanceResult.error) throw attendanceResult.error;
        if (settingsResult.error) throw settingsResult.error;
        if (!settingsResult.data || settingsResult.data.default_session_rate == null) {
          throw new Error("The academy hourly rate is not configured");
        }

        const profiles = (profilesResult.data ?? []) as CoachProfile[];
        const attendance = (attendanceResult.data ?? []) as CoachAttendance[];
        const hourlyRate = Number(settingsResult.data.default_session_rate);
        const now = Date.now();
        const nextRows: PortalPayrollRow[] = [];

        for (const profile of profiles) {
          const payroll = calculateCoachPayroll(
            attendance.filter((row) => row.coach_profile_id === profile.id),
            now,
            sessionHours,
            PENALTY_HOURS,
            EXCUSE_NOTICE_HOURS
          );
          if (!profile.is_active && payroll.attendedHours === 0 && payroll.deductedHours === 0) continue;
          nextRows.push({
            coachId: profile.id,
            coachName: profile.full_name,
            attendedHours: payroll.attendedHours,
            deductedHours: payroll.deductedHours,
            payableHours: payroll.eligibleHours,
            amount: round2(payroll.eligibleHours * hourlyRate),
          });
        }

        if (!active) return;
        setRows(nextRows);
        setRate(hourlyRate);
        setCurrency(settingsResult.data.currency_code?.trim() || "EGP");
      } catch (error) {
        console.error("Could not load coach portal payroll", error);
        if (active) {
          setRows([]);
          setLoadError(true);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [start, end, refreshKey]);

  useEffect(() => {
    const timer = window.setInterval(reload, REFRESH_MS);
    window.addEventListener("focus", reload);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", reload);
    };
  }, [reload]);

  const totalHours = round2(rows.reduce((sum, row) => sum + row.attendedHours, 0));
  const totalAmount = round2(rows.reduce((sum, row) => sum + row.amount, 0));
  const money = (amount: number) => `${formatNumber(amount, language)} ${currency}`;

  const columns: Column<PortalPayrollRow>[] = [
    { key: "coachName", header: t("payments.coach"), render: (_value, row) => <span className="font-semibold text-primary">{row.coachName}</span> },
    { key: "attendedHours", header: t("payments.hours"), render: (_value, row) => `${formatNumber(row.attendedHours, language)} ${t("common.hoursShort")}` },
    { key: "deductedHours", header: t("payments.deductedHours"), render: (_value, row) => `${formatNumber(row.deductedHours, language)} ${t("common.hoursShort")}` },
    { key: "payableHours", header: t("payments.payableHours"), render: (_value, row) => `${formatNumber(row.payableHours, language)} ${t("common.hoursShort")}` },
    { key: "amount", header: t("payments.total"), render: (_value, row) => <span className="font-semibold text-primary">{money(row.amount)}</span> },
  ];

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("payments.portalTitle")}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t("payments.portalDescription")}</p>
        </div>
        <div className="sm:ms-auto sm:w-56">
          <Input
            type="month"
            label={t("payments.month")}
            value={month}
            onChange={(event) => setMonthInput(event.target.value)}
          />
        </div>
      </div>

      {loadError ? (
        <div role="alert" className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-danger dark:text-rose-400">{t("payments.loadFailed")}</p>
          <Button variant="outline" onClick={reload}>{t("payments.retry")}</Button>
        </div>
      ) : loading ? (
        <p role="status" className="text-sm text-gray-500 dark:text-slate-400">{t("common.loading")}</p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard
              title={t("payments.portalHours")}
              value={`${formatNumber(totalHours, language)} ${t("common.hoursShort")}`}
              icon="⏱️"
            />
            <StatCard title={t("payments.portalDue")} value={money(totalAmount)} tone="warning" icon="💰" />
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400">
            {t("payments.currentRate", { rate: formatNumber(rate, language), currency })} · {formatMonth(month, language)}
          </p>
          <DataTable
            columns={columns}
            data={rows}
            rowKey={(row) => row.coachId}
            emptyMessage={t("payments.empty")}
            minWidth={720}
          />
        </>
      )}
    </section>
  );
}
