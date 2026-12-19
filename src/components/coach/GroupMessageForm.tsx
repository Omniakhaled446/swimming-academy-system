"use client";

import { useState } from "react";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { sendCaptainNote } from "@/components/swimmer/captainNotes";
import { toISO } from "@/components/swimmer/swimmerData";
import { Swimmer } from "@/lib/coach/swimmers";
import { useCoachT } from "@/lib/coach/i18n";

export default function GroupMessageForm({
  groupId,
  swimmers,
  coachName,
}: {
  groupId: string;
  swimmers: Swimmer[];
  coachName: string;
}) {
  const { t } = useCoachT();
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!text.trim()) {
      setError(t("fb.errEmpty"));
      return;
    }

    // The same note the swimmer gets as feedback, sent to everyone in the group.
    // No evaluation here, so the swimmer's last evaluation stays as it is.
    for (const swimmer of swimmers) {
      sendCaptainNote(swimmer.name, {
        date: toISO(new Date()),
        captain: `Captain ${coachName}`,
        text: text.trim(),
        progress: "On track",
      });
    }

    setStatus(t("gm.sent", { n: swimmers.length }));
    setText("");
    setError("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-xl bg-surface p-4 dark:bg-[#070d19]/60 dark:ring-1 dark:ring-slate-800"
    >
      <label className="block text-sm font-semibold text-primary dark:text-slate-100">
        {t("gm.label")}
        <textarea
          rows={3}
          name={`group-message-${groupId}`}
          className={`${inputCls} mt-1 bg-white font-normal dark:bg-[#070d19]`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus("");
            setError("");
          }}
        />
      </label>
      {error && <p className="text-sm text-danger dark:text-rose-400">{error}</p>}
      {status && <p className="text-sm text-success dark:text-emerald-400">{status}</p>}
      <button type="submit" className={btnPrimary}>
        {t("gm.send")}
      </button>
    </form>
  );
}
