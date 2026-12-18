"use client";

import Link from "next/link";
import { ReactNode, useMemo, useState, useSyncExternalStore } from "react";
import SwimmerLayout from "@/components/swimmer/SwimmerLayout";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { GROUPS, addDays, fmtDate, parseISO, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { fmtTimeRange, sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import { Badge, PageHeader, btnOutline, btnPrimary } from "@/components/swimmer/ui";

const READ_KEY = "swimmer-read-notifications-v1";

// ---- saved "read" list ----

const listeners = new Set<() => void>();
// Used only when localStorage refuses a write (private mode, quota)
let fallback: string | undefined;

function subscribeRead(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw(): string {
  if (fallback !== undefined) return fallback;
  try {
    return localStorage.getItem(READ_KEY) || "[]";
  } catch {
    return "[]";
  }
}

function saveRead(ids: string[]) {
  const next = JSON.stringify(ids);
  try {
    localStorage.setItem(READ_KEY, next);
    fallback = undefined;
  } catch {
    fallback = next;
  }
  listeners.forEach((notify) => notify());
}

// today's date is read in the browser, not while the page is prerendered
const noSubscribe = () => () => {};
const getToday = () => toISO(startOfToday());
const getServerToday = () => "";

type Item = {
  id: string;
  title: string;
  body: string;
  unread: boolean;
  action?: ReactNode;
  sortKey: number; // bigger = higher in the list
};

export default function NotificationsPage() {
  const { ready, subscription, responses, attendance, makeups, notes, respond } = useSwimmerProfile();
  const todayISO = useSyncExternalStore(noSubscribe, getToday, getServerToday);
  const rawRead = useSyncExternalStore(subscribeRead, readRaw, () => "[]");
  const readIds = useMemo<string[]>(() => {
    try {
      const saved = JSON.parse(rawRead);
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }, [rawRead]);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const markRead = (id: string) => !readIds.includes(id) && saveRead([...readIds, id]);

  if (!ready || !todayISO) return <SwimmerLayout><p className="text-gray-500 dark:text-slate-400">Loading...</p></SwimmerLayout>;

  const today = parseISO(todayISO);
  const isRead = (id: string) => readIds.includes(id);
  const items: Item[] = [];

  if (subscription) {
    const sessions = sessionsForSubscription(subscription);
    const lastId = sessions[sessions.length - 1]?.id;
    const tomorrow = addDays(today, 1);
    const next = sessions.find((s) => sessionDate(s) >= today && !attendance[s.id]);
    const until = validUntil(subscription);

    // 1) confirmation: sessions today or tomorrow
    for (const s of sessions) {
      const day = sessionDate(s);
      if (attendance[s.id] || day < today || day > tomorrow) continue;
      const id = `confirm-${s.id}`;
      const reply = responses[s.id];
      const isToday = day.getTime() === today.getTime();
      items.push({
        id,
        title: isToday ? "Confirm today's session" : "Confirm tomorrow's session",
        body: `${fmtDate(day)} | ${fmtTimeRange(s)} | ${s.location}. Will you attend?`,
        unread: !reply && !isRead(id),
        sortKey: 1000,
        action: reply ? (
          <div className="flex items-center gap-2">
            <Badge tone={reply === "confirmed" ? "green" : "red"}>{reply === "confirmed" ? "Confirmed" : "Can't come"}</Badge>
            <button className={btnOutline} onClick={() => respond(s.id, reply === "confirmed" ? "declined" : "confirmed")}>Change</button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button className={btnPrimary} onClick={() => { respond(s.id, "confirmed"); markRead(id); }}>I&apos;m coming</button>
            <button className={btnOutline} onClick={() => { respond(s.id, "declined"); markRead(id); }}>I can&apos;t come</button>
          </div>
        ),
      });
    }

    // 2) renew
    if (!next || until < today) {
      const id = `ended-${subscription.firstSession}`;
      items.push({
        id,
        title: "Subscription ended, renew",
        body: "Your sessions are finished or your subscription time has passed. Renew to keep training.",
        unread: !isRead(id),
        sortKey: 900,
        action: <Link href="/swimmer/subscription" className={btnPrimary} onClick={() => markRead(id)}>Renew subscription</Link>,
      });
    } else if (next.id === lastId) {
      const id = `last-${subscription.firstSession}`;
      items.push({
        id,
        title: "Last session, please renew",
        body: `Your last session is ${fmtDate(sessionDate(next))}. Renew to keep your place.`,
        unread: !isRead(id),
        sortKey: 900,
        action: <Link href="/swimmer/subscription" className={btnPrimary} onClick={() => markRead(id)}>Renew subscription</Link>,
      });
    }
  }

  // 3) makeup requests
  for (const m of makeups) {
    const id = `makeup-${m.id}-${m.status}`;
    const g = GROUPS.find((x) => x.id === m.groupId);
    const where = g ? `${fmtDate(parseISO(m.date))} | ${g.location} | ${g.start} - ${g.end}` : fmtDate(parseISO(m.date));
    const tone = m.status === "approved" ? "green" : m.status === "rejected" ? "red" : m.status === "cancelled" ? "gray" : "amber";
    items.push({
      id,
      title: m.status === "pending" ? "Makeup request sent" : "Makeup request answered",
      body: m.status === "pending" ? `Waiting for Admin: ${where}.` : `Your request for ${where} was reviewed by Admin.`,
      unread: m.status !== "pending" && !isRead(id),
      sortKey: 500 + parseISO(m.sentOn).getTime() / 1e11,
      action: <Badge tone={tone}>{m.status.charAt(0).toUpperCase() + m.status.slice(1)}</Badge>,
    });
  }

  // 4) notes sent by the captain
  for (const n of notes) {
    const id = `note-${n.id}`;
    items.push({
      id,
      title: `New note from ${n.captain}`,
      body: n.text,
      unread: !isRead(id),
      sortKey: n.sentAt / 1e10,
      action: <Link href="/swimmer/progress" className={btnOutline} onClick={() => markRead(id)}>View progress</Link>,
    });
  }

  items.sort((a, b) => b.sortKey - a.sortKey);
  const shown = filter === "unread" ? items.filter((i) => i.unread) : items;
  const unreadCount = items.filter((i) => i.unread).length;

  return (
    <SwimmerLayout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <PageHeader title="Notifications" description="Updates about your sessions, subscription and captain notes" />
          <div className="flex flex-wrap gap-2">
            <button className={filter === "all" ? btnPrimary : btnOutline} onClick={() => setFilter("all")}>All</button>
            <button className={filter === "unread" ? btnPrimary : btnOutline} onClick={() => setFilter("unread")}>
              Unread{unreadCount > 0 ? ` (${unreadCount})` : ""}
            </button>
            {unreadCount > 0 && (
              <button className={btnOutline} onClick={() => saveRead(Array.from(new Set([...readIds, ...items.map((i) => i.id)])))}>
                Mark all as read
              </button>
            )}
          </div>
        </div>

        <ul className="space-y-3">
          {shown.length === 0 && (
            <li className="rounded-2xl bg-white p-6 text-center text-gray-500 ring-1 ring-sky-100 dark:bg-[#0f172a] dark:text-slate-400 dark:ring-slate-800">
              {filter === "unread" ? "You're all caught up." : "No notifications yet. They appear here when you subscribe, book sessions or your captain writes to you."}
            </li>
          )}
          {shown.map((n) => (
            <li
              key={n.id}
              className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ring-1 ${
                n.unread
                  ? "bg-surface ring-sky-200 dark:bg-[#070d19] dark:ring-sky-900/70"
                  : "bg-white ring-sky-100 dark:bg-[#0f172a] dark:ring-slate-800"
              }`}
            >
              <div className="flex min-w-[240px] flex-1 items-start gap-3 text-primary dark:text-slate-100">
                <button
                  onClick={() => markRead(n.id)}
                  aria-label={n.unread ? "Mark as read" : "Read"}
                  title={n.unread ? "Mark as read" : "Read"}
                  className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${n.unread ? "bg-secondary dark:bg-sky-400" : "bg-slate-300 dark:bg-slate-600"}`}
                />
                <div>
                  <p className="font-bold">{n.title}</p>
                  <p className="text-sm text-gray-600 dark:text-slate-400">{n.body}</p>
                </div>
              </div>
              {n.action}
            </li>
          ))}
        </ul>
      </div>
    </SwimmerLayout>
  );
}
