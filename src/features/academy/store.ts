"use client";

import { useSyncExternalStore } from "react";
import { createPersistedStore } from "@/lib/persisted-store";
import { todayISO } from "@/lib/dates";
import type { AcademyState } from "@/types";
import { SEED_TODAY, seedState } from "./seed";

/** Bump when the shape of AcademyState changes so stale demo data is dropped. */
const DATA_VERSION = 1;

export const academyStore = createPersistedStore<AcademyState>(
  "swimming-academy-data",
  seedState,
  DATA_VERSION
);

export function useAcademy(): AcademyState {
  return useSyncExternalStore(
    academyStore.subscribe,
    academyStore.getSnapshot,
    academyStore.getServerSnapshot
  );
}

const subscribeNever = () => () => {};

/**
 * Today's date (`YYYY-MM-DD`). The server/hydration value is a constant so the
 * first client render matches the server HTML; the real date follows at once.
 */
export function useToday(): string {
  return useSyncExternalStore(subscribeNever, todayISO, () => SEED_TODAY);
}
