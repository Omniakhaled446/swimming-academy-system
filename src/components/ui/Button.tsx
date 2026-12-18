import type { ButtonHTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";

type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

  const variants: Record<ButtonVariant, string> = {
    primary:
      "bg-primary text-white hover:bg-secondary dark:bg-accent dark:text-slate-950 dark:hover:bg-light-accent",
    secondary:
      "bg-secondary text-white hover:bg-primary dark:bg-surface dark:text-primary dark:hover:bg-secondary dark:hover:text-white",
    outline:
      "border border-primary text-primary hover:bg-surface dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800",
    ghost:
      "text-primary hover:bg-surface dark:text-slate-200 dark:hover:bg-slate-800",
    danger:
      "bg-danger text-white hover:opacity-90 dark:bg-red-500 dark:text-white",
  };

  const sizes: Record<ButtonSize, string> = {
    sm: "px-3 py-2 text-sm",
    md: "px-5 py-2.5 text-sm sm:text-base",
    lg: "px-7 py-3 text-lg",
  };

  return (
    <button
      type={type}
      className={twMerge(
        clsx(baseStyles, variants[variant], sizes[size], className)
      )}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
