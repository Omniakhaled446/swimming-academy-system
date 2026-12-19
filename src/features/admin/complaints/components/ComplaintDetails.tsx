"use client";

import { useState, type FormEvent } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import DetailList from "@/components/shared/DetailList";
import StatusBadge from "@/components/ui/statusBadge";
import { useToast } from "@/components/shared/Toast";
import { formatDateTime } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase/client";
import type { Complaint, ComplaintStatus } from "@/types";

const STATUSES: ComplaintStatus[] = ["pending", "in_progress", "resolved", "rejected"];

export default function ComplaintDetails({
  complaint,
  onClose,
  onSaved,
}: {
  complaint: Complaint;
  onClose: () => void;
  onSaved: (complaint: Complaint) => void;
}) {
  const { t, language } = useTranslation();
  const toast = useToast();

  const [status, setStatus] = useState<ComplaintStatus>(complaint.status);
  const [response, setResponse] = useState(complaint.adminResponse ?? "");
  const [error, setError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  const closing = status === "resolved" || status === "rejected";

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = response.trim();

    if (closing && text.length < 5) {
      setError(t("complaints.responseRequired"));
      return;
    }
    if (text.length > 1000) {
      setError(t("v.tooLong"));
      return;
    }
    if (status === complaint.status && text === (complaint.adminResponse ?? "")) {
      setError(t("complaints.nothingChanged"));
      return;
    }

    const databaseStatus =
      status === "pending" ? "open" : status === "rejected" ? "closed" : status;

    setSaving(true);
    try {
      const { error: saveError } = await getSupabase().rpc(
        "admin_respond_to_complaint",
        {
          p_complaint_id: complaint.id,
          p_status: databaseStatus,
          p_admin_response: text || null,
        }
      );

      if (saveError) throw saveError;

      const resolvedAt = closing
        ? complaint.resolvedAt ?? new Date().toISOString()
        : undefined;
      onSaved({
        ...complaint,
        status,
        adminResponse: text || undefined,
        resolvedAt,
      });
      toast.success(t("complaints.saved"));
    } catch (saveError) {
      console.error("Could not update complaint", saveError);
      toast.error(t("complaints.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <DetailList
        items={[
          { label: t("complaints.sender"), value: complaint.submitterName },
          { label: t("complaints.type"), value: t(`role.${complaint.submitterRole}`) },
          { label: t("common.status"), value: <StatusBadge status={complaint.status} /> },
          { label: t("complaints.submittedAt"), value: formatDateTime(complaint.createdAt, language) },
          {
            label: t("complaints.resolvedAt"),
            value: complaint.resolvedAt && formatDateTime(complaint.resolvedAt, language),
          },
        ]}
      />

      <div className="rounded-xl border border-gray-100 p-4 dark:border-slate-800 dark:bg-[#070d19]/60">
        <p className="text-xs font-medium text-gray-500 dark:text-slate-400">{t("complaints.subject")}</p>
        <p className="mt-1 font-semibold text-primary dark:text-slate-100">{complaint.subject}</p>
        <p className="mt-3 text-xs font-medium text-gray-500 dark:text-slate-400">{t("complaints.message")}</p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-gray-700 dark:text-slate-200">{complaint.message}</p>
      </div>

      <Select
        label={t("complaints.changeStatus")}
        placeholder={null}
        value={status}
        onChange={(e) => {
          setStatus(e.target.value as ComplaintStatus);
          setError(undefined);
        }}
        options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))}
      />

      <Textarea
        label={t("complaints.response")}
        helperText={closing ? t("complaints.responseHelpClosing") : t("complaints.responseHelp")}
        value={response}
        maxLength={1000}
        onChange={(e) => {
          setResponse(e.target.value);
          setError(undefined);
        }}
        error={error}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" loading={saving}>
          {t("complaints.save")}
        </Button>
      </div>
    </form>
  );
}
