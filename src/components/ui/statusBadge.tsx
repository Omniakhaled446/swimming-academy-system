"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useTranslation } from "@/lib/i18n";
import type { ReactNode } from "react";

export type BadgeTone = "success" | "warning" | "danger" | "info" | "neutral";

const toneStyles: Record<BadgeTone, string> = {
  success: "bg-green-100 text-green-700",
  warning: "bg-orange-100 text-orange-700",
  danger: "bg-red-100 text-red-700",
  info: "bg-sky-100 text-sky-700",
  neutral: "bg-gray-100 text-gray-600",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold",
          toneStyles[tone],
          className
        )
      )}
    >
      {children}
    </span>
  );
}

/** Every status used by the shared data model, mapped to a colour. */
const statusTones = {
  // subscriptions / accounts
  active: "success",
  expired: "danger",
  completed: "success",
  cancelled: "neutral",
  inactive: "neutral",
  // sessions & enrollments
  scheduled: "info",
  booked: "info",
  attended: "success",
  absent: "danger",
  makeup_booked: "info",
  makeup_completed: "success",
  // attendance
  present: "success",
  excused: "warning",
  // complaints, requests, payments
  pending: "warning",
  in_progress: "info",
  resolved: "success",
  rejected: "danger",
  approved: "success",
  paid: "success",
  partially_paid: "warning",
  refunded: "neutral",
} as const satisfies Record<string, BadgeTone>;

export type Status = keyof typeof statusTones;

interface StatusBadgeProps {
  status: Status;
  label?: string;
  className?: string;
}

export default function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const { t } = useTranslation();
  return (
    <Badge tone={statusTones[status]} className={className}>
      {label ?? t(`status.${status}`)}
    </Badge>
  );
}
