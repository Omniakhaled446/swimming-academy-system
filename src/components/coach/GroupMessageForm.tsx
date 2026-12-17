"use client";

import { useState } from "react";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import { sendCaptainNote } from "@/components/swimmer/captainNotes";
import { toISO } from "@/components/swimmer/swimmerData";
import { Swimmer } from "@/lib/coach/swimmers";

export default function GroupMessageForm({
  groupId,
  swimmers,
  coachName,
}: {
  groupId: number;
  swimmers: Swimmer[];
  coachName: string;
}) {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!text.trim()) {
      setError("Please write a message.");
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

    setStatus(`Message sent to ${swimmers.length} swimmer(s).`);
    setText("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-xl bg-surface p-4">
      <label className="block text-sm font-semibold text-primary">
        Message to the group
        <textarea
          rows={3}
          name={`group-message-${groupId}`}
          className={`${inputCls} mt-1 bg-white font-normal`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus("");
            setError("");
          }}
        />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      {status && <p className="text-sm text-success">{status}</p>}
      <button type="submit" className={btnPrimary}>
        Send to Group
      </button>
    </form>
  );
}
