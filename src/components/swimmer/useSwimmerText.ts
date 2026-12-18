"use client";

import { useMemo } from "react";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import type { TrainingSession } from "@/types";
import { fmtTimeRange } from "@/lib/academy/sessions";
import {
  fmtDate,
  fmtLong,
  fmtShort,
  groupDay,
  groupLabel,
  locationName,
  timeLabel,
  type Group,
} from "./swimmerData";

const LEVEL_KEYS: Record<string, TranslationKey> = {
  Beginner: "level.beginner",
  Intermediate: "level.intermediate",
  Advanced: "level.advanced",
};

// Everything a swimmer page needs to show text in the current language:
// the translate function plus date, time, place and level formatters.
// Stored values (levels, "On track", club names, ids) stay in English; only their display changes.
export function useSwimmerText() {
  const { t, language } = useTranslation();

  return useMemo(
    () => ({
      t,
      language,
      fmtDate: (d: Date) => fmtDate(d, language),
      fmtShort: (d: Date) => fmtShort(d, language),
      fmtLong: (d: Date) => fmtLong(d, language),
      groupLabel: (g: Group) => groupLabel(g, language),
      groupDay: (g: Group) => groupDay(g, language),
      location: (name: string) => locationName(name, language),
      time: (label: string) => timeLabel(label, language),
      timeRange: (session: TrainingSession) => fmtTimeRange(session, language),
      level: (value: string) => (LEVEL_KEYS[value] ? t(LEVEL_KEYS[value]) : value),
      progress: (value: "On track" | "Needs practice") =>
        value === "On track" ? t("sp.onTrack") : t("sp.needsPractice"),
    }),
    [t, language]
  );
}
