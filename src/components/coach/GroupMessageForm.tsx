"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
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
      <Textarea
        label="Message to the group"
        name={`group-message-${groupId}`}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setStatus("");
          setError("");
        }}
        className="min-h-24"
      />
      {error && <p className="text-sm text-danger">{error}</p>}
      {status && <p className="text-sm text-success">{status}</p>}
      <Button type="submit" size="sm">
        Send to Group
      </Button>
    </form>
  );
}
