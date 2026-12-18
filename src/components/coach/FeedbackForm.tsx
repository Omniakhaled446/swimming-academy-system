"use client";

import { useState } from "react";
import { btnPrimary, inputCls } from "@/components/swimmer/ui";
import {
  CaptainNote,
  getNotesFor,
  sendCaptainNote,
} from "@/components/swimmer/captainNotes";
import { toISO } from "@/components/swimmer/swimmerData";
import { LEVELS, setSwimmerLevel, Swimmer } from "@/lib/coach/swimmers";
import { useCoachT } from "@/lib/coach/i18n";

const percents = Array.from({ length: 11 }, (_, i) => i * 10);
const selectStyle = `${inputCls} mt-1 block`;
const optionStyle = "dark:bg-[#0f172a] dark:text-slate-100";

function Percent({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="text-sm font-semibold text-primary dark:text-slate-100">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={selectStyle}
      >
        {percents.map((p) => (
          <option key={p} value={p} className={optionStyle}>
            {p}%
          </option>
        ))}
      </select>
    </label>
  );
}

export default function FeedbackForm({
  swimmer,
  coachName,
}: {
  swimmer: Swimmer;
  coachName: string;
}) {
  // start from the last evaluation sent to this swimmer
  const { t, level: levelName } = useCoachT();
  const [last] = useState(() =>
    getNotesFor(swimmer.name).find((note) => note.evaluation)
  );
  const [level, setLevel] = useState(swimmer.level);
  const [levelProgress, setLevelProgress] = useState(last?.levelProgress ?? 0);
  const [evaluation, setEvaluation] = useState(
    last?.evaluation ?? { breathing: 0, kick: 0, armStroke: 0 }
  );
  const [progress, setProgress] = useState<CaptainNote["progress"]>("On track");
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"" | "sent">("");

  const nextLevel = LEVELS[LEVELS.indexOf(level) + 1];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setSwimmerLevel(level);
    sendCaptainNote(swimmer.name, {
      date: toISO(new Date()),
      captain: `Captain ${coachName}`,
      text: text.trim(),
      progress,
      evaluation,
      levelProgress,
    });
    setText("");
    setStatus("sent");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl bg-sky-50/70 p-4 dark:bg-[#070d19]/60 dark:ring-1 dark:ring-slate-800"
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold text-primary dark:text-slate-100">
          {t("fb.level")}
          <select
            value={level}
            onChange={(e) => {
              setLevel(e.target.value);
              setLevelProgress(0);
            }}
            className={selectStyle}
          >
            {LEVELS.map((l) => (
              <option key={l} value={l} className={optionStyle}>
                {levelName(l)}
              </option>
            ))}
          </select>
        </label>

        {nextLevel && (
          <Percent
            label={t("fb.progressToward", { level: levelName(nextLevel) })}
            value={levelProgress}
            onChange={setLevelProgress}
          />
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Percent
          label={t("fb.breathing")}
          value={evaluation.breathing}
          onChange={(v) => setEvaluation({ ...evaluation, breathing: v })}
        />
        <Percent
          label={t("fb.kick")}
          value={evaluation.kick}
          onChange={(v) => setEvaluation({ ...evaluation, kick: v })}
        />
        <Percent
          label={t("fb.armStroke")}
          value={evaluation.armStroke}
          onChange={(v) => setEvaluation({ ...evaluation, armStroke: v })}
        />
      </div>

      <label className="block text-sm font-semibold text-primary dark:text-slate-100">
        {t("fb.overall")}
        <select
          value={progress}
          onChange={(e) =>
            setProgress(e.target.value as CaptainNote["progress"])
          }
          className={selectStyle}
        >
          <option value="On track" className={optionStyle}>
            {t("fb.onTrack")}
          </option>
          <option value="Needs practice" className={optionStyle}>
            {t("fb.needsPractice")}
          </option>
        </select>
      </label>

      <label className="block text-sm font-semibold text-primary dark:text-slate-100">
        {t("fb.messageOptional")}
        <textarea
          rows={4}
          name={`message-${swimmer.name}`}
          className={`${inputCls} mt-1 font-normal`}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setStatus("");
          }}
        />
      </label>

      {status === "sent" && (
        <p className="text-sm text-success dark:text-emerald-400">
          {t("fb.sent")}
        </p>
      )}

      <button type="submit" className={btnPrimary}>
        {t("fb.send")}
      </button>
    </form>
  );
}
