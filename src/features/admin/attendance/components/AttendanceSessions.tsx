"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import StatusBadge, { Badge } from "@/components/ui/statusBadge";
import EmptyState from "@/components/shared/EmptyState";
import { useToast } from "@/components/shared/Toast";
import { clearAttendance, recordAttendance } from "@/features/academy/actions";
import { getSubscriptionUsage, liveEnrollments } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, isValidISODate, timePart } from "@/lib/dates";
import { formatLongDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { AttendanceStatus } from "@/types";

const OPTIONS: { status: AttendanceStatus; key: "attendance.present" | "attendance.absent" | "attendance.excused"; active: string }[] = [
  { status: "present", key: "attendance.present", active: "bg-success text-white" },
  { status: "absent", key: "attendance.absent", active: "bg-danger text-white" },
  { status: "excused", key: "attendance.excused", active: "bg-warning text-white" },
];

export default function AttendanceSessions() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();

  const [date, setDate] = useState<string | null>(null);
  const [coachId, setCoachId] = useState("");
  const selectedDate = date ?? today;

  const sessions = data.trainingSessions
    .filter(
      (s) =>
        datePart(s.startsAt) === selectedDate &&
        s.status !== "cancelled" &&
        (!coachId || s.coachId === coachId)
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  const isFuture = selectedDate > today;

  const mark = (enrollmentId: string, status: AttendanceStatus) => {
    const result = recordAttendance(enrollmentId, status, data.adminProfile.id);
    if (result.ok) toast.success(t("attendance.saved"));
    else toast.error(t(result.error));
  };

  const clear = (enrollmentId: string) => {
    const result = clearAttendance(enrollmentId);
    if (result.ok) toast.success(t("attendance.cleared"));
    else toast.error(t(result.error));
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[14rem_14rem_auto] sm:items-end">
        <Input
          type="date"
          label={t("common.date")}
          value={selectedDate}
          onChange={(e) => isValidISODate(e.target.value) && setDate(e.target.value)}
        />
        <Select
          label={t("schedule.coach")}
          placeholder={t("swimmers.allCoaches")}
          value={coachId}
          onChange={(e) => setCoachId(e.target.value)}
          options={data.coaches.map((c) => ({ value: c.id, label: c.fullName }))}
        />
        {selectedDate !== today && (
          <Button variant="outline" onClick={() => setDate(null)}>
            {t("attendance.goToday")}
          </Button>
        )}
      </div>

      <p className="text-sm font-semibold text-primary">{formatLongDate(selectedDate, language)}</p>

      {isFuture && (
        <p className="rounded-xl bg-orange-50 px-4 py-3 text-sm text-orange-700">
          {t("attendance.futureNotice")}
        </p>
      )}

      {sessions.length === 0 ? (
        <EmptyState title={t("attendance.noSessions")} description={t("attendance.noSessionsHint")} />
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => {
            const coach = data.coaches.find((c) => c.id === session.coachId);
            const enrolled = liveEnrollments(data, session.id);

            return (
              <section key={session.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-primary">{session.title}</h3>
                    <p className="text-sm text-gray-500">
                      {formatTime(timePart(session.startsAt), language)} – {formatTime(timePart(session.endsAt), language)}
                      {" · "}
                      {coach?.fullName}
                    </p>
                  </div>
                  <StatusBadge status={session.status} />
                </div>

                {enrolled.length === 0 ? (
                  <p className="text-sm text-gray-400">{t("schedule.noSwimmers")}</p>
                ) : (
                  <ul className="divide-y divide-gray-100">
                    {enrolled.map((enrollment) => {
                      const swimmer = data.swimmers.find((s) => s.id === enrollment.swimmerId);
                      const subscription = data.subscriptions.find((s) => s.id === enrollment.subscriptionId);
                      const usage = subscription ? getSubscriptionUsage(data, subscription) : null;
                      const record = data.attendance.find((a) => a.enrollmentId === enrollment.id);

                      return (
                        <li key={enrollment.id} className="flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:justify-between">
                          <div className="min-w-0">
                            <p className="flex flex-wrap items-center gap-2 font-semibold text-gray-800">
                              {swimmer?.fullName}
                              {enrollment.isMakeup && <Badge tone="info">{t("attendance.makeup")}</Badge>}
                            </p>
                            {usage && subscription && (
                              <p className="text-xs text-gray-500">
                                <span dir="ltr">{subscription.subscriptionNumber}</span>
                                {" · "}
                                {t("attendance.balance", { used: usage.used, total: usage.total, remaining: usage.remaining })}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <div role="group" aria-label={t("attendance.record")} className="inline-flex overflow-hidden rounded-xl border border-gray-200">
                              {OPTIONS.map((option) => {
                                const selected = record?.status === option.status;
                                return (
                                  <button
                                    key={option.status}
                                    type="button"
                                    aria-pressed={selected}
                                    disabled={isFuture}
                                    onClick={() => mark(enrollment.id, option.status)}
                                    className={`px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                      selected ? option.active : "bg-white text-gray-600 hover:bg-surface"
                                    }`}
                                  >
                                    {t(option.key)}
                                  </button>
                                );
                              })}
                            </div>
                            {record && (
                              <Button size="sm" variant="ghost" onClick={() => clear(enrollment.id)}>
                                {t("attendance.undo")}
                              </Button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
