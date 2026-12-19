"use client";

import { useState, type FormEvent } from "react";
import { PageHeader, Panel, btnPrimary, inputCls } from "@/components/swimmer/ui";
import { useCoachT } from "@/lib/coach/i18n";
import { getSupabase } from "@/lib/supabase/client";

export default function ComplaintForm() {
  const { t } = useCoachT();
  const [subject, setSubject] = useState("");
  const [details, setDetails] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice("");

    const cleanSubject = subject.trim();
    const cleanDetails = details.trim();
    if (!cleanSubject || !cleanDetails) {
      setError(t("cp.error"));
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const supabase = getSupabase();
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) {
        setError(t("cp.signInRequired"));
        return;
      }

      const { error: insertError } = await supabase.rpc("submit_complaint", {
        p_swimmer_id: null,
        p_subject: cleanSubject,
        p_description: cleanDetails,
      });

      if (insertError) throw insertError;

      setSubject("");
      setDetails("");
      setNotice(t("cp.sent"));
    } catch (submitError) {
      console.error("Could not submit complaint", submitError);
      setError(t("cp.sendFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  const edit = (set: (value: string) => void) => (value: string) => {
    set(value);
    setNotice("");
    setError("");
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-5">
      <PageHeader title={t("cp.title")} description={t("cp.desc")} />

      <Panel>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <label className="block text-sm font-semibold text-primary dark:text-slate-100">
            {t("cp.subject")}
            <input
              className={`${inputCls} mt-1 font-normal`}
              placeholder={t("cp.subjectPh")}
              value={subject}
              onChange={(e) => edit(setSubject)(e.target.value)}
              maxLength={200}
              disabled={submitting}
            />
          </label>

          <label className="block text-sm font-semibold text-primary dark:text-slate-100">
            {t("cp.details")}
            <textarea
              rows={7}
              className={`${inputCls} mt-1 resize-y font-normal`}
              placeholder={t("cp.detailsPh")}
              value={details}
              onChange={(e) => edit(setDetails)(e.target.value)}
              maxLength={10000}
              disabled={submitting}
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:border dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="rounded-lg bg-sky-50 p-3 text-sm text-primary dark:border dark:border-sky-900/60 dark:bg-sky-950/60 dark:text-sky-200"
            >
              {notice}
            </p>
          )}

          <button
            type="submit"
            className={`${btnPrimary} w-full py-3 sm:w-auto`}
            disabled={submitting}
          >
            {submitting ? t("loading") : t("cp.send")}
          </button>
        </form>
      </Panel>
    </div>
  );
}
