import { SelectHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: {
    label: string;
    value: string;
  }[];
}

export default function Select({
  label,
  error,
  helperText,
  options,
  className,
  id,
  ...props
}: SelectProps) {
  const selectId = id || props.name;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-semibold text-primary"
        >
          {label}
        </label>
      )}

      <select
        id={selectId}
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
        <option value="">Select an option</option>

        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p className="text-sm text-danger">{error}</p>
      )}

      {!error && helperText && (
        <p className="text-sm text-gray-500">{helperText}</p>
      )}
    </div>
  );
}