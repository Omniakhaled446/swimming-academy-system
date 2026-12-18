import { HTMLAttributes } from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
}

export default function Card({
  title,
  description,
  children,
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={twMerge(
        clsx(
          "rounded-3xl bg-white p-5 shadow-lg shadow-primary/5 ring-1 ring-primary/5",
          className
        )
      )}
      {...props}
    >
      {title && (
        <h3 className="text-lg font-bold text-primary">
          {title}
        </h3>
      )}

      {description && (
        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      )}

      {children && (
        <div className={title || description ? "mt-4" : ""}>
          {children}
        </div>
      )}
    </div>
  );
}