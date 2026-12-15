import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import { clsx } from "clsx";

interface StatCardProps {
  title: string;
  value: ReactNode;
  description?: string;
  icon?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

const toneText = {
  default: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

export default function StatCard({
  title,
  value,
  description,
  icon,
  tone = "default",
}: StatCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className={clsx("mt-3 text-2xl font-bold sm:text-3xl", toneText[tone])}>
            {value}
          </p>
          {description && (
            <p className="mt-2 text-xs text-gray-400">{description}</p>
          )}
        </div>

        {icon && (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface text-2xl">
            <span aria-hidden="true">{icon}</span>
          </div>
        )}
      </div>
    </Card>
  );
}
