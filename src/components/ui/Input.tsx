import { forwardRef, type InputHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

/** Input types whose content is always left-to-right (even on Arabic pages). */
const LTR_TYPES = new Set(["email", "tel", "number", "url", "password", "date", "time", "month"]);

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className, id, type, dir, required, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full space-y-2">
        {label && (
          <label
            htmlFor={inputId}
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

        <input
          ref={ref}
          id={inputId}
          type={type}
          required={required}
          dir={dir ?? (type && LTR_TYPES.has(type) ? "ltr" : undefined)}
          className={twMerge(
            clsx(
              "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-all",
              "placeholder:text-gray-400 focus:ring-2 focus:ring-accent/20",
              error
                ? "border-danger focus:border-danger"
                : "border-gray-200 focus:border-accent",
              "disabled:cursor-not-allowed disabled:bg-gray-100",
              // Keep LTR-only fields aligned with the page direction.
              type && LTR_TYPES.has(type) && "text-start",
              className
            )
          )}
          aria-invalid={!!error}
          aria-describedby={
            error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />

        {error && (
          <p id={`${inputId}-error`} role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        {!error && helperText && (
          <p id={`${inputId}-helper`} className="text-sm text-gray-500">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
