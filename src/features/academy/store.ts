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

export type SyncPhase = "idle" | "loading" | "ready" | "synced" | "error";

export interface SyncStatus {
  phase: SyncPhase;
  error?: string | null;
}

export const emptyState: AcademyState = seedState;

const INITIAL_SYNC_STATUS: SyncStatus = { phase: "idle", error: null };
let currentSyncStatus: SyncStatus = INITIAL_SYNC_STATUS;
const syncListeners = new Set<() => void>();

function emitSyncChange() {
  for (const listener of syncListeners) {
    listener();
  }
}

export function getSyncStatus(): SyncStatus {
  return currentSyncStatus;
}

export function setSyncStatus(next: SyncStatus | ((prev: SyncStatus) => SyncStatus)) {
  const resolved = typeof next === "function" ? next(currentSyncStatus) : next;
  currentSyncStatus = {
    phase: resolved.phase,
    error: resolved.error ?? null,
  };
  emitSyncChange();
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (listener) => {
      syncListeners.add(listener);
      return () => syncListeners.delete(listener);
    },
    getSyncStatus,
    () => INITIAL_SYNC_STATUS
  );
}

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
