
import { CoachSession } from "@/lib/coach/types";

interface SessionCardProps {
  session: CoachSession;
  onViewSwimmers?: (session: CoachSession) => void;
}

export default function SessionCard({
  session,
  onViewSwimmers,
}: SessionCardProps) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-bold text-primary">{session.title}</h3>
          <p className="mt-1 text-sm text-gray-400">
            {session.startTime} - {session.endTime}
          </p>
        </div>

        <span className="rounded-lg bg-surface px-3 py-1 text-xs font-semibold text-primary">
          {session.swimmers.length} Swimmers
        </span>
      </div>

      <button
        type="button"
        onClick={() => onViewSwimmers?.(session)}
        className="mt-5 text-sm font-semibold text-primary hover:underline"
      >
        View Swimmers →
      </button>
    </div>
  );
}
