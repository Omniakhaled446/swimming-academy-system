"use client";

import Link from "next/link";
import { useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DetailList from "@/components/shared/DetailList";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StatusBadge, { Badge } from "@/components/ui/statusBadge";
import { useToast } from "@/components/shared/Toast";
import { cancelSession, enrollSwimmer, removeEnrollment } from "@/features/academy/actions";
import { eligibleSwimmerIds, liveEnrollments } from "@/features/academy/rules";
import { useAcademy, useToday } from "@/features/academy/store";
import { datePart, durationHours, timePart } from "@/lib/dates";
import { formatDate, formatTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

export default function SessionDetails({
  sessionId,
  onClose,
}: {
  sessionId: string;
  onClose: () => void;
}) {
  const { t, language } = useTranslation();
  const toast = useToast();
  const data = useAcademy();
  const today = useToday();

  const [swimmerId, setSwimmerId] = useState("");
  const [confirmCancel, setConfirmCancel] = useState(false);

  const session = data.trainingSessions.find((s) => s.id === sessionId);
  if (!session) return null;

  const coach = data.coaches.find((c) => c.id === session.coachId);
  const enrolled = liveEnrollments(data, session.id);
  const canEdit = session.status === "scheduled";
  const eligible = canEdit ? eligibleSwimmerIds(data, session.id, today) : [];

  const add = () => {
    if (!swimmerId) return;
    const result = enrollSwimmer(session.id, swimmerId);
    if (result.ok) {
      toast.success(t("schedule.swimmerAdded"));
      setSwimmerId("");
    } else toast.error(t(result.error));
  };

  const remove = (enrollmentId: string) => {
    const result = removeEnrollment(enrollmentId);
    if (result.ok) toast.success(t("schedule.swimmerRemoved"));
    else toast.error(t(result.error));
  };

  const doCancel = () => {
    const result = cancelSession(session.id);
    if (result.ok) {
      toast.success(t("schedule.sessionCancelled"));
      onClose();
    } else toast.error(t(result.error));
    setConfirmCancel(false);
  };

  return (
    <div className="space-y-6">
      <DetailList
        items={[
          { label: t("schedule.sessionTitle"), value: session.title },
          { label: t("common.status"), value: <StatusBadge status={session.status} /> },
          { label: t("schedule.coach"), value: coach?.fullName },
          { label: t("common.date"), value: formatDate(datePart(session.startsAt), language) },
          {
            label: t("schedule.time"),
            value: `${formatTime(timePart(session.startsAt), language)} – ${formatTime(timePart(session.endsAt), language)}`,
          },
          {
            label: t("schedule.duration"),
            value: `${durationHours(session.startsAt, session.endsAt)} ${t("common.hoursShort")}`,
          },
          { label: t("schedule.enrolled"), value: `${enrolled.length}/${session.capacity}` },
          { label: t("common.notes"), value: session.notes },
        ]}
      />

      <section>
        <h3 className="mb-3 text-sm font-bold text-primary dark:text-slate-100">{t("schedule.swimmersInSession")}</h3>
        {enrolled.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-slate-500">{t("schedule.noSwimmers")}</p>
        ) : (
          <ul className="divide-y divide-gray-100 rounded-xl border border-gray-100 dark:divide-slate-800 dark:border-slate-800 dark:bg-[#070d19]/60">
            {enrolled.map((enrollment) => {
              const swimmer = data.swimmers.find((s) => s.id === enrollment.swimmerId);
              const removable = canEdit && (enrollment.status === "booked" || enrollment.status === "makeup_booked");
              return (
                <li key={enrollment.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
                  <span className="font-medium text-gray-700 dark:text-slate-200">{swimmer?.fullName}</span>
                  <span className="flex items-center gap-2">
                    {enrollment.isMakeup && <Badge tone="info">{t("attendance.makeup")}</Badge>}
                    <StatusBadge status={enrollment.status} />
                    {removable && (
                      <Button size="sm" variant="danger" onClick={() => remove(enrollment.id)}>
                        {t("common.remove")}
                      </Button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {canEdit && (
        <section className="space-y-2">
          <h3 className="text-sm font-bold text-primary dark:text-slate-100">{t("schedule.addSwimmer")}</h3>
          {eligible.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-slate-400">{t("schedule.noEligible")}</p>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <Select
                aria-label={t("schedule.addSwimmer")}
                value={swimmerId}
                onChange={(e) => setSwimmerId(e.target.value)}
                options={data.swimmers
                  .filter((s) => eligible.includes(s.id))
                  .map((s) => ({ value: s.id, label: s.fullName }))}
              />
              <Button onClick={add} disabled={!swimmerId}>
                {t("common.add")}
              </Button>
            </div>
          )}
          <p className="text-xs text-gray-400 dark:text-slate-500">{t("schedule.eligibleHint")}</p>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row">
          {canEdit && (
            <Button variant="danger" onClick={() => setConfirmCancel(true)}>
              {t("schedule.cancelSession")}
            </Button>
          )}
          {datePart(session.startsAt) <= today && session.status !== "cancelled" && (
            <Link
              href="/attendance"
              className="inline-flex items-center justify-center rounded-xl border border-primary px-5 py-2.5 text-sm font-semibold text-primary hover:bg-surface dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              {t("schedule.recordAttendance")}
            </Link>
          )}
        </div>
        <Button variant="outline" onClick={onClose}>
          {t("common.close")}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title={t("schedule.cancelSession")}
        message={t("schedule.cancelSessionMessage")}
        tone="danger"
        confirmLabel={t("schedule.cancelSession")}
        onConfirm={doCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </div>
  );
}
