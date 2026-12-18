import type { TranslationKey } from "@/lib/i18n";

/** Swimming levels used by swimmers (free text in the data model). */
export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

const levelKeys: Record<string, TranslationKey> = {
  Beginner: "level.beginner",
  Intermediate: "level.intermediate",
  Advanced: "level.advanced",
};

/** Translation key for a known level, otherwise null (show the raw text). */
export const levelKey = (level?: string): TranslationKey | null =>
  level ? (levelKeys[level] ?? null) : null;
