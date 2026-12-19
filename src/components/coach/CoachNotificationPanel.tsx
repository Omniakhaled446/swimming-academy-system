"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/layout/Icons";
import { addDays, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { getSupabase } from "@/lib/supabase/client";
import { useMyGroups } from "@/lib/coach/admin";
import { useAttendance } from "@/lib/coach/attendance";
import { PENALTY_HOURS, useExcuses } from "@/lib/coach/excuses";
import { useCoachT } from "@/lib/coach/i18n";
import { useCurrentCoach } from "@/lib/coach/session";
import { monthSessions } from "@/lib/coach/sessions";

interface NotificationItem {
  id: string;
  href: string;
  icon: string;
  text: string;
  unread?: boolean;
}

interface ComplaintResponseNotification {
  id: string;
  body: string;
  read_at: string | null;
}

const COMPLAINT_NOTIFICATIONS_REFRESH_MS = 15_000;

// Session ids look like "2026-12-19-3": the date, then the group id.
const dateOfSessionId = (id: string) => new Date(`${id.slice(0, 10)}T00:00:00`);

/**
 * The bell in the coach header. Today it is built from what the coach portal
 * already knows: sessions still to confirm, the Admin's answer to an excuse,
 * and an incomplete profile.
 *
 */
export default function CoachNotificationPanel() {
  const { t, date } = useCoachT();
  const coach = useCurrentCoach();
  const myGroups = useMyGroups(coach?.key);
  const answers = useAttendance(coach?.key);
  const excuses = useExcuses(coach?.key);
  const [open, setOpen] = useState(false);
  const [complaintResponses, setComplaintResponses] = useState<{
    userId: string;
    items: ComplaintResponseNotification[];
  } | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!coach?.key) return;

    let active = true;
    const loadComplaintResponses = async () => {
      try {
        const { data, error } = await getSupabase()
          .from("notifications")
          .select("id, body, read_at")
          .eq("recipient_profile_id", coach.key)
          .eq("type", "complaint_response")
          .order("created_at", { ascending: false })
          .limit(5);
        if (error) throw error;
        if (active) {
          setComplaintResponses({
            userId: coach.key,
            items: (data ?? []).map((item) => ({
              id: item.id,
              body: item.body ?? "",
              read_at: item.read_at,
            })),
          });
        }
      } catch (error) {
        console.error("Could not load complaint response notifications", error);
      }
    };

    void loadComplaintResponses();
    const timer = window.setInterval(
      () => void loadComplaintResponses(),
      COMPLAINT_NOTIFICATIONS_REFRESH_MS
    );
    window.addEventListener("focus", loadComplaintResponses);

    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadComplaintResponses);
    };
  }, [coach?.key]);

  const items = useMemo<NotificationItem[]>(() => {
    if (!coach) return [];
    const list: NotificationItem[] = [];

    // 1) the Admin's answer to an excuse
    for (const [sessionId, excuse] of Object.entries(excuses)) {
      const when = date(dateOfSessionId(sessionId));
      if (excuse.status === "approved") {
        list.push({ id: `ex-${sessionId}`, href: "/coach/schedule", icon: "✅", text: t("notif.excuseApproved", { date: when }) });
      } else if (excuse.status === "rejected") {
        list.push({ id: `ex-${sessionId}`, href: "/coach/payments", icon: "⚠️", text: t("notif.excuseRejected", { date: when, hours: PENALTY_HOURS }) });
      } else {
        list.push({ id: `ex-${sessionId}`, href: "/coach/schedule", icon: "⏳", text: t("notif.excusePending", { date: when }) });
      }
    }

    // 2) sessions today or tomorrow that are not confirmed yet
    const today = startOfToday();
    const tomorrowISO = toISO(addDays(today, 1));
    const todayISO = toISO(today);
    for (const s of [...monthSessions(today, myGroups), ...monthSessions(addDays(today, 1), myGroups)]) {
      const iso = toISO(s.date);
      if ((iso !== todayISO && iso !== tomorrowISO) || answers[s.id]) continue;
      if (list.some((item) => item.id === `confirm-${s.id}`)) continue;
      list.push({ id: `confirm-${s.id}`, href: "/coach/schedule", icon: "📅", text: t("notif.confirm", { date: date(s.date) }) });
    }

    // 3) profile not finished
    if (!coach.completed) {
      list.push({ id: "profile", href: "/coach/profile", icon: "👤", text: t("notif.completeProfile") });
    }

    const coachComplaintResponses =
      complaintResponses?.userId === coach.key ? complaintResponses.items : [];
    for (const notification of coachComplaintResponses) {
      list.unshift({
        id: `complaint-${notification.id}`,
        href: "/coach/complaints",
        icon: "💬",
        text: `${t("notif.complaintResponse")}: ${notification.body}`,
        unread: notification.read_at === null,
      });
    }

    return list;
  }, [coach, excuses, answers, myGroups, complaintResponses, t, date]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-label={t("notif.title")}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="relative rounded-full bg-white p-2 text-primary shadow-sm hover:bg-surface dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
      >
        <Icon name="bell" />
        {items.length > 0 && (
          <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white">
            {items.filter((item) => item.unread !== false).length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-gray-100 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          <p className="px-3 py-2 text-sm font-bold text-primary dark:text-slate-100">{t("notif.title")}</p>

          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-gray-400 dark:text-slate-400">{t("notif.empty")}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => {
                      setOpen(false);
                      if (item.id.startsWith("complaint-") && item.unread) {
                        const notificationId = item.id.slice("complaint-".length);
                        void (async () => {
                          try {
                            const { error } = await getSupabase().rpc(
                              "mark_notification_read",
                              { p_id: notificationId }
                            );
                            if (error) throw error;
                            setComplaintResponses((current) => {
                              if (!current || current.userId !== coach?.key) return current;
                              return {
                                userId: current.userId,
                                items: current.items.map((notification) =>
                                  notification.id === notificationId
                                    ? { ...notification, read_at: new Date().toISOString() }
                                    : notification
                                ),
                              };
                            });
                          } catch (error) {
                            console.error("Could not mark complaint notification as read", error);
                          }
                        })();
                      }
                    }}
                    className="flex items-start gap-3 rounded-xl px-3 py-3 text-sm text-gray-700 transition-colors hover:bg-surface dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span aria-hidden="true">{item.icon}</span>
                    <span>{item.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
