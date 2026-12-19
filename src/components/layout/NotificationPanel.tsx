"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useAcademy, useToday } from "@/features/academy/store";
import { daysLeft, isExpiringSoon } from "@/features/academy/rules";
import { useTranslation, type TranslationKey } from "@/lib/i18n";
import { Icon } from "./Icons";

interface NotificationItem {
  id: string;
  href: string;
  icon: string;
  text: string;
}

export default function NotificationPanel() {
  const { t } = useTranslation();
  const data = useAcademy();
  const today = useToday();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [pendingExcuses, setPendingExcuses] = useState(0);
  const [pendingMakeupRequests, setPendingMakeupRequests] = useState(0);
  const [pendingSubscriptionRequests, setPendingSubscriptionRequests] = useState(0);
  const [pendingRegistrationRequests, setPendingRegistrationRequests] = useState(0);

  // coach excuses waiting for the Admin's decision
  useEffect(() => {
    let active = true;
    const loadPendingExcuses = async () => {
      try {
        const { count, error } = await getSupabase()
          .from("coach_session_attendance")
          .select("id", { count: "exact", head: true })
          .eq("excuse_status", "pending");
        if (error) throw error;
        if (active) setPendingExcuses(count ?? 0);
      } catch (error) {
        console.error("Could not load pending coach excuses", error);
      }
    };

    void loadPendingExcuses();
    const timer = window.setInterval(() => void loadPendingExcuses(), 15_000);
    window.addEventListener("focus", loadPendingExcuses);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadPendingExcuses);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingRegistrationRequests = async () => {
      try {
        const { count, error } = await getSupabase()
          .from("swimmer_registration_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending");
        if (error) throw error;
        if (active) setPendingRegistrationRequests(count ?? 0);
      } catch (error) {
        console.error("Could not load pending swimmer registrations", error);
      }
    };

    void loadPendingRegistrationRequests();
    const timer = window.setInterval(() => void loadPendingRegistrationRequests(), 15_000);
    window.addEventListener("focus", loadPendingRegistrationRequests);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadPendingRegistrationRequests);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingSubscriptionRequests = async () => {
      try {
        const { count, error } = await getSupabase()
          .from("subscriptions")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending_payment");
        if (error) throw error;
        if (active) setPendingSubscriptionRequests(count ?? 0);
      } catch (error) {
        console.error("Could not load pending subscription requests", error);
      }
    };

    void loadPendingSubscriptionRequests();
    const timer = window.setInterval(() => void loadPendingSubscriptionRequests(), 15_000);
    window.addEventListener("focus", loadPendingSubscriptionRequests);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadPendingSubscriptionRequests);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPendingMakeupRequests = async () => {
      try {
        const { count, error } = await getSupabase()
          .from("portal_makeup_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending");
        if (error) throw error;
        if (active) setPendingMakeupRequests(count ?? 0);
      } catch (error) {
        console.error("Could not load pending makeup requests", error);
      }
    };

    void loadPendingMakeupRequests();
    const timer = window.setInterval(() => void loadPendingMakeupRequests(), 15_000);
    window.addEventListener("focus", loadPendingMakeupRequests);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", loadPendingMakeupRequests);
    };
  }, []);

  const items = useMemo<NotificationItem[]>(() => {
    const list: NotificationItem[] = [];
    const prefs = data.notificationSettings;

    if (prefs.expiryReminders) {
      for (const subscription of data.subscriptions) {
        if (!isExpiringSoon(data, subscription, today, prefs.expiryReminderDays)) continue;
        const swimmer = data.swimmers.find((item) => item.id === subscription.swimmerId);
        list.push({
          id: `exp-${subscription.id}`,
          href: "/subscriptions",
          icon: "⏰",
          text: t("notif.expiring", {
            name: swimmer?.fullName ?? "",
            number: subscription.subscriptionNumber,
            days: daysLeft(subscription, today),
          }),
        });
      }
    }

    if (prefs.scheduleRequestsAlerts) {
      const pending = data.scheduleRequests.filter((item) => item.status === "pending").length;
      if (pending > 0) {
        list.push({
          id: "requests",
          href: "/schedule",
          icon: "📅",
          text: t("notif.scheduleRequests", { count: pending }),
        });
      }
    }

    if (prefs.newComplaintsAlerts) {
      const pending = data.complaints.filter((item) => item.status === "pending").length;
      if (pending > 0) {
        list.push({
          id: "complaints",
          href: "/complaints",
          icon: "💬",
          text: t("notif.complaints", { count: pending }),
        });
      }
    }

    if (pendingExcuses > 0) {
      list.push({
        id: "coach-excuses",
        href: "/attendance",
        icon: "📝",
        text: t("notif.excuses", { count: pendingExcuses }),
      });
    }

    if (pendingMakeupRequests > 0) {
      list.push({
        id: "makeup-requests",
        href: "/makeup-requests",
        icon: "🏊",
        text: t("notif.makeupRequests", { count: pendingMakeupRequests }),
      });
    }

    if (pendingSubscriptionRequests > 0) {
      list.push({
        id: "subscription-requests",
        href: "/subscriptions",
        icon: "📋",
        text: t("notif.subscriptionRequests", { count: pendingSubscriptionRequests }),
      });
    }

    if (pendingRegistrationRequests > 0) {
      list.push({
        id: "registration-requests",
        href: "/swimmers",
        icon: "👤",
        text: t("notif.registrationRequests", { count: pendingRegistrationRequests }),
      });
    }

    return list;
  }, [data, today, t, pendingExcuses, pendingMakeupRequests, pendingSubscriptionRequests, pendingRegistrationRequests]);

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

  const label: TranslationKey = "notif.title";

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-label={t(label)}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-primary shadow-md shadow-primary/10 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent dark:bg-slate-900 dark:text-slate-100 dark:shadow-black/30 dark:hover:bg-slate-800"
      >
        <Icon name="bell" />
        {items.length > 0 && (
          <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white">
            {items.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-gray-100 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          <p className="px-3 py-2 text-sm font-bold text-primary dark:text-slate-100">
            {t(label)}
          </p>

          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-gray-400 dark:text-slate-400">
              {t("notif.empty")}
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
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
