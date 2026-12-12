import type { ReactNode } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={twMerge(
        clsx(
          "flex flex-col items-center justify-center rounded-2xl",
          "border border-dashed border-gray-200 bg-surface/50",
          "px-6 py-12 text-center",
          className
        )
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-secondary shadow-sm"
        >
          {icon}
        </div>
      )}

      <h3 className="text-base font-bold text-primary">
        {title}
      </h3>

      {description && (
        <p className="mt-1 max-w-md text-sm text-gray-500">
          {description}
        </p>
      )}

      {action && (
        <div className="mt-5">
          {action}
        </div>
      )}
    </div>
  );
}