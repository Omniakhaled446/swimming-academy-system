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
          className="block text-sm font-semibold text-primary"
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
            "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-all",
            "focus:ring-2 focus:ring-accent/20",
            error
              ? "border-danger focus:border-danger"
              : "border-gray-200 focus:border-accent",
            "disabled:cursor-not-allowed disabled:bg-gray-100",
            className
          )
        )}
        aria-invalid={!!error}
        {...props}
      >
        {emptyLabel !== null && <option value="">{emptyLabel}</option>}

        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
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
        <p className="text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}
