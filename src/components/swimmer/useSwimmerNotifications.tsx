"use client";

import Link from "next/link";
import { ReactNode, useMemo, useSyncExternalStore } from "react";
import { GROUPS, addDays, parseISO, startOfToday, toISO } from "@/components/swimmer/swimmerData";
import { useSwimmerProfile } from "@/components/swimmer/SwimmerProfileContext";
import { useSwimmerText } from "@/components/swimmer/useSwimmerText";
import { sessionDate, sessionsForSubscription, validUntil } from "@/lib/academy/sessions";
import type { TranslationKey } from "@/lib/i18n";
import { Badge, btnOutline, btnPrimary } from "@/components/swimmer/ui";

// Shared by the notifications page and the bell dropdown in the header,
// so both always show the same list.

const READ_KEY = "swimmer-read-notifications-v1";

const makeupStatusKey: Record<string, TranslationKey> = {
  pending: "status.pending",
  approved: "status.approved",
  rejected: "status.rejected",
  cancelled: "status.cancelled",
};

// ---- saved "read" list ----

export const listeners = new Set<() => void>();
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

export function saveRead(ids: string[]) {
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

export type Item = {
  id: string;
  title: string;
  body: string;
  unread: boolean;
  action?: ReactNode;
  sortKey: number; // bigger = higher in the list
};

export function useSwimmerNotifications() {
  const { ready, subscription, responses, attendance, makeups, notes, respond } = useSwimmerProfile();
  const x = useSwimmerText();
  const { t } = x;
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

  const markRead = (id: string) => !readIds.includes(id) && saveRead([...readIds, id]);

  const loaded = ready && !!todayISO;
  const items: Item[] = [];

  if (loaded) {
    const today = parseISO(todayISO);
    const isRead = (id: string) => readIds.includes(id);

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
          title: isToday ? t("sp.nt.confirmToday") : t("sp.nt.confirmTomorrow"),
          body: `${x.fmtDate(day)} | ${x.timeRange(s)} | ${x.location(s.location)}. ${t("sp.nt.willAttend")}`,
          unread: !reply && !isRead(id),
          sortKey: 1000,
          action: reply ? (
            <div className="flex items-center gap-2">
              <Badge tone={reply === "confirmed" ? "green" : "red"}>{reply === "confirmed" ? t("sp.confirmed") : t("sp.cantCome")}</Badge>
              <button className={btnOutline} onClick={() => respond(s.id, reply === "confirmed" ? "declined" : "confirmed")}>{t("sp.change")}</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button className={btnPrimary} onClick={() => { respond(s.id, "confirmed"); markRead(id); }}>{t("sp.imComing")}</button>
              <button className={btnOutline} onClick={() => { respond(s.id, "declined"); markRead(id); }}>{t("sp.iCantCome")}</button>
            </div>
          ),
        });
      }

      // 2) renew
      if (!next || until < today) {
        const id = `ended-${subscription.firstSession}`;
        items.push({
          id,
          title: t("sp.nt.endedTitle"),
          body: t("sp.nt.endedBody"),
          unread: !isRead(id),
          sortKey: 900,
          action: <Link href="/swimmer/subscription" className={btnPrimary} onClick={() => markRead(id)}>{t("sp.renewSub")}</Link>,
        });
      } else if (next.id === lastId) {
        const id = `last-${subscription.firstSession}`;
        items.push({
          id,
          title: t("sp.dash.lastRenew"),
          body: t("sp.nt.lastBody", { date: x.fmtDate(sessionDate(next)) }),
          unread: !isRead(id),
          sortKey: 900,
          action: <Link href="/swimmer/subscription" className={btnPrimary} onClick={() => markRead(id)}>{t("sp.renewSub")}</Link>,
        });
      }
    }

    // 3) makeup requests
    for (const m of makeups) {
      const id = `makeup-${m.id}-${m.status}`;
      const g = GROUPS.find((x) => x.id === m.groupId);
      const where = g ? `${x.fmtDate(parseISO(m.date))} | ${x.location(g.location)} | ${x.time(g.start)} - ${x.time(g.end)}` : x.fmtDate(parseISO(m.date));
      const tone = m.status === "approved" ? "green" : m.status === "rejected" ? "red" : m.status === "cancelled" ? "gray" : "amber";
      items.push({
        id,
        title: m.status === "pending" ? t("sp.nt.mkSent") : t("sp.nt.mkAnswered"),
        body: m.status === "pending" ? t("sp.nt.mkWaiting", { where }) : t("sp.nt.mkReviewed", { where }),
        unread: m.status !== "pending" && !isRead(id),
        sortKey: 500 + parseISO(m.sentOn).getTime() / 1e11,
        action: <Badge tone={tone}>{t(makeupStatusKey[m.status])}</Badge>,
      });
    }

    // 4) notes sent by the captain
    for (const n of notes) {
      const id = `note-${n.id}`;
      items.push({
        id,
        title: t("sp.nt.newNote", { name: n.captain }),
        body: n.text,
        unread: !isRead(id),
        sortKey: n.sentAt / 1e10,
        action: <Link href="/swimmer/progress" className={btnOutline} onClick={() => markRead(id)}>{t("sp.nt.viewProgress")}</Link>,
      });
    }

    items.sort((a, b) => b.sortKey - a.sortKey);
  }

  const unreadCount = items.filter((i) => i.unread).length;

  return { loaded, items, unreadCount, readIds, markRead };
}
