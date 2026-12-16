import type { ReactNode } from "react";
import Card from "@/components/ui/Card";
import { Icon, type IconName } from "@/components/layout/Icons";
import { clsx } from "clsx";

interface StatCardProps {
  title: string;
  value: ReactNode;
  description?: string;
  /** Emoji kept for backwards compatibility; mapped to an SVG icon below. */
  icon?: string;
  tone?: "default" | "success" | "warning" | "danger";
}

const toneText = {
  default: "text-primary",
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
};

const iconByEmoji: Record<string, IconName> = {
  "⏰": "clock", "⏱️": "clock", "⏳": "clock", "⚠️": "bell", "✅": "check",
  "🆕": "chart", "🏊": "swimmers", "👨‍🏫": "coaches", "💬": "message",
  "💰": "card", "📋": "card", "🛠️": "settings",
};

export default function StatCard({ title, value, description, icon, tone = "default" }: StatCardProps) {
  const name = icon ? iconByEmoji[icon] : undefined;

  return (
    <Card>
      {icon && (
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-surface text-secondary">
          {name ? <Icon name={name} className="h-5 w-5" /> : <span aria-hidden="true">{icon}</span>}
        </div>
      )}
      <p className={clsx("text-2xl font-bold sm:text-3xl", toneText[tone])}>{value}</p>
      <p className="mt-1 text-sm font-medium text-gray-500">{title}</p>
      {description && <p className="mt-1 text-xs text-gray-400">{description}</p>}
    </Card>
  );
}
