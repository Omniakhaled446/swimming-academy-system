import type { TextareaHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export default function Textarea({
  label,
  error,
  helperText,
  className,
  id,
  required,
  ...props
}: TextareaProps) {
  const textareaId = id || props.name;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={textareaId}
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

      <textarea
        id={textareaId}
        required={required}
        className={twMerge(
          clsx(
            "min-h-28 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-all",
            "placeholder:text-gray-400 focus:ring-2 focus:ring-accent/20",
            error
              ? "border-danger focus:border-danger"
              : "border-gray-200 focus:border-accent",
            "disabled:cursor-not-allowed disabled:bg-gray-100",
            className
          )
        )}
        aria-invalid={!!error}
        {...props}
      />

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
