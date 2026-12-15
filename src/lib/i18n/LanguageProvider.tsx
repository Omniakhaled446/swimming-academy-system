"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ar } from "./ar";
import { en, type TranslationKey } from "./en";

export type Language = "ar" | "en";
export type Direction = "rtl" | "ltr";

export const LANGUAGE_STORAGE_KEY = "swimming-academy-lang";
export const DEFAULT_LANGUAGE: Language = "ar";

const dictionaries: Record<Language, Record<TranslationKey, string>> = { ar, en };

export const directionOf = (language: Language): Direction =>
  language === "ar" ? "rtl" : "ltr";

/* ---------- tiny external store so SSR and hydration always agree ---------- */

const listeners = new Set<() => void>();

function readLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return stored === "en" || stored === "ar" ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LANGUAGE_STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function writeLanguage(language: Language) {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    /* ignore: the choice just won't persist */
  }
  listeners.forEach((listener) => listener());
}

/* ---------- context ---------- */

type Params = Record<string, string | number>;

interface LanguageContextValue {
  language: Language;
  dir: Direction;
  isRTL: boolean;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (key: TranslationKey, params?: Params) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribe,
    readLanguage,
    () => DEFAULT_LANGUAGE
  );

  // Keep <html lang dir> in sync (an inline script in the layout sets it
  // before first paint to avoid a flash).
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = directionOf(language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => writeLanguage(next), []);
  const toggleLanguage = useCallback(
    () => writeLanguage(readLanguage() === "ar" ? "en" : "ar"),
    []
  );

  const value = useMemo<LanguageContextValue>(() => {
    const dictionary = dictionaries[language];
    return {
      language,
      dir: directionOf(language),
      isRTL: language === "ar",
      setLanguage,
      toggleLanguage,
      t: (key, params) => {
        let text = dictionary[key] ?? en[key] ?? key;
        if (params) {
          for (const [name, replacement] of Object.entries(params)) {
            text = text.replaceAll(`{${name}}`, String(replacement));
          }
        }
        return text;
      },
    };
  }, [language, setLanguage, toggleLanguage]);

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

export function useTranslation(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used inside <LanguageProvider>");
  }
  return context;
}
