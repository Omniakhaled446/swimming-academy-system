"use client";

import type { SelectHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useTranslation } from "@/lib/i18n";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: {
    label: string;
    value: string;
    disabled?: boolean;
  }[];
  /** Text of the empty option. Pass `null` to remove the empty option. */
  placeholder?: string | null;
}

export default function Select({
  label,
  error,
  helperText,
  options,
  className,
  id,
  placeholder,
  required,
  ...props
}: SelectProps) {
  const { t } = useTranslation();
  const selectId = id || props.name;
  const emptyLabel = placeholder === undefined ? t("common.selectOption") : placeholder;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-semibold text-primary dark:text-slate-100"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="ms-1 text-danger">
              *
            </span>
          )}
        </label>
      )}

      <select
        id={selectId}
        required={required}
        className={twMerge(
          clsx(
            "w-full rounded-xl border bg-white px-4 py-3 text-sm text-slate-900 outline-none transition-all",
            "dark:bg-slate-900 dark:text-slate-100",
            "focus:ring-2 focus:ring-accent/20 dark:focus:ring-accent/30",
            error
              ? "border-danger focus:border-danger"
              : "border-gray-200 focus:border-accent dark:border-slate-700",
            "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400",
            "dark:disabled:bg-slate-800/70 dark:disabled:text-slate-500",
            className
          )
        )}
        aria-invalid={!!error}
        {...props}
      >
        {emptyLabel !== null && (
          <option value="" className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
            {emptyLabel}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {!error && helperText && (
        <p className="text-sm text-gray-500 dark:text-slate-400">{helperText}</p>
      )}
    </div>
  );
}
