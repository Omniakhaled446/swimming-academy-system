import { isValidISODate } from "./dates";
import type { TranslationKey } from "./i18n";

export type FieldError = TranslationKey | undefined;

export const isPhone = (value: string) => /^\+?[0-9][0-9\s-]{6,17}$/.test(value.trim());

export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

export function validateRequired(value: string): FieldError {
  return value.trim() ? undefined : "v.required";
}

export function validateName(value: string): FieldError {
  const trimmed = value.trim();
  if (!trimmed) return "v.required";
  if (trimmed.length < 3) return "v.nameShort";
  if (trimmed.length > 80) return "v.tooLong";
  return undefined;
}

export function validatePhone(value: string, required = false): FieldError {
  if (!value.trim()) return required ? "v.required" : undefined;
  return isPhone(value) ? undefined : "v.phone";
}

export function validateBirthDate(value: string, today: string): FieldError {
  if (!value) return undefined;
  if (!isValidISODate(value)) return "v.date";
  if (value > today) return "v.dateFuture";
  if (value < "1920-01-01") return "v.date";
  return undefined;
}

export const hasErrors = (errors: Record<string, FieldError>) =>
  Object.values(errors).some(Boolean);
