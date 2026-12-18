import { ReactNode } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export default function PageHeader({
  title,
  description,
  action,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={twMerge(
        clsx(
          "mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
          className
        )
      )}
    >
      <div>
        <h1 className="text-2xl font-bold text-primary dark:text-slate-100 md:text-3xl">
          {title}
        </h1>

        {description && (
          <p className="mt-2 text-sm text-gray-500 dark:text-slate-400 md:text-base">
            {description}
          </p>
        )}
      </div>

      {action && (
        <div className="shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}
