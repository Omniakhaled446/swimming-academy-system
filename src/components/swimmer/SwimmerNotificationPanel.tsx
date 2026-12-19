"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/layout/Icons";
import { useTranslation } from "@/lib/i18n";
import { useSwimmerNotifications } from "./useSwimmerNotifications";

const MAX_SHOWN = 5;

/** The bell in the swimmer header: a small list under the bell, like the admin's. */
export default function SwimmerNotificationPanel() {
  const { t } = useTranslation();
  const { loaded, items, unreadCount, markRead } = useSwimmerNotifications();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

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

  const shown = items.slice(0, MAX_SHOWN);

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
        {loaded && unreadCount > 0 && (
          <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-gray-100 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          <p className="px-3 py-2 text-sm font-bold text-primary dark:text-slate-100">{t("notif.title")}</p>

          {shown.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-gray-400 dark:text-slate-400">{t("notif.empty")}</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {shown.map((item) => (
                <li key={item.id}>
                  <Link
                    href="/swimmer/notifications"
                    onClick={() => {
                      markRead(item.id);
                      setOpen(false);
                    }}
                    className="flex items-start gap-3 rounded-xl px-3 py-3 text-sm text-gray-700 transition-colors hover:bg-surface dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${item.unread ? "bg-secondary dark:bg-sky-400" : "bg-slate-300 dark:bg-slate-600"}`}
                    />
                    <span className="min-w-0">
                      <span className="block font-bold">{item.title}</span>
                      <span className="line-clamp-2 block text-xs text-gray-500 dark:text-slate-400">{item.body}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            href="/swimmer/notifications"
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-xl px-3 py-2.5 text-center text-sm font-semibold text-secondary transition-colors hover:bg-surface dark:text-sky-400 dark:hover:bg-slate-800"
          >
            {t("sp.nt.viewAll")}
          </Link>
        </div>
      )}
    </div>
  );
}
