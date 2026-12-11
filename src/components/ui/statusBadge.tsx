import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

type Status =
  | "active"
  | "expired"
  | "pending"
  | "completed"
  | "cancelled";

interface StatusBadgeProps {
  status: Status;
  label?: string;
  className?: string;
}

const statusStyles: Record<Status, string> = {
  active: "bg-green-100 text-green-700",
  expired: "bg-red-100 text-red-700",
  pending: "bg-orange-100 text-orange-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const statusLabels: Record<Status, string> = {
  active: "Active",
  expired: "Expired",
  pending: "Pending",
  completed: "Completed",
  cancelled: "Cancelled",
};

export default function StatusBadge({
  status,
  label,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={twMerge(
        clsx(
          "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
          statusStyles[status],
          className
        )
      )}
    >
      {label ?? statusLabels[status]}
    </span>
  );
}