/**
 * Tiny external store persisted to localStorage, built for
 * useSyncExternalStore.
 *
 * - The server snapshot is always the seed, so server HTML and the first
 *   client render always match (no hydration errors).
 * - The client snapshot lazily hydrates from localStorage.
 * - Browser-only persistence is a DEMO measure. Production data must live in
 *   the shared database (Supabase), see docs/Data-model.md.
 */
export interface PersistedStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  setState: (updater: (current: T) => T) => void;
  reset: () => void;
}

export function createPersistedStore<T>(
  storageKey: string,
  seed: T,
  version: number
): PersistedStore<T> {
  let state: T = seed;
  let hydrated = false;
  const listeners = new Set<() => void>();

  const read = () => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { version?: number; data?: T };
      if (parsed.version === version && parsed.data) state = parsed.data;
    } catch {
      /* corrupted or unavailable storage: fall back to the seed */
    }
  };

  const write = () => {
    try {
      window.localStorage.setItem(
        storageKey,
        JSON.stringify({ version, data: state })
      );
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  };

  const emit = () => listeners.forEach((listener) => listener());

  const onStorage = (event: StorageEvent) => {
    if (event.key !== storageKey) return;
    state = seed;
    read();
    emit();
  };

  const hydrate = () => {
    if (hydrated || typeof window === "undefined") return;
    hydrated = true;
    read();
  };

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          window.removeEventListener("storage", onStorage);
        }
      };
    },
    getSnapshot() {
      hydrate();
      return state;
    },
    getServerSnapshot() {
      return seed;
    },
    setState(updater) {
      hydrate();
      state = updater(state);
      write();
      emit();
    },
    reset() {
      state = seed;
      hydrated = true;
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
      emit();
    },
  };
}
