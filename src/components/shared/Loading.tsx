import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface LoadingProps {
  label?: string;
  fullPage?: boolean;
  className?: string;
}

export default function Loading({
  label = "Loading...",
  fullPage = false,
  className,
}: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={twMerge(
        clsx(
          "flex flex-col items-center justify-center gap-3 py-10",
          fullPage && "min-h-[60vh]",
          className
        )
      )}
    >
      <span
        aria-hidden="true"
        className="h-8 w-8 animate-spin rounded-full border-4 border-accent border-t-secondary"
      />

      <p className="text-sm font-medium text-gray-500">
        {label}
      </p>
    </div>
  );
}