"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/features/auth/session";
import { useTranslation } from "@/lib/i18n";
import type { UserRole } from "@/types";
import { Icon } from "./Icons";

interface AccountMenuProps {
  userName: string;
  email?: string;
  role: UserRole;
  /** Where "Profile" goes. Defaults to /profile for the admin; coach and swimmer pass their own. */
  profileHref?: string;
}

export default function AccountMenu({ userName, email, role, profileHref }: AccountMenuProps) {
  const profileLink = profileHref ?? (role === "admin" ? "/profile" : undefined);
  const { t } = useTranslation();
  const router = useRouter();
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

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.replace("/login");
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t("nav.account")}
        onClick={() => setOpen((value) => !value)}
        className="rounded-full transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-white shadow-md shadow-primary/10 dark:shadow-black/30 sm:h-10 sm:w-10">
          {userName.charAt(0).toUpperCase()}
        </span>
      </button>

      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-60 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/40">
          <div className="border-b border-gray-100 px-3 py-3 dark:border-slate-800">
            <p className="truncate text-sm font-bold text-primary dark:text-slate-100">
              {userName}
            </p>
            {email && (
              <p
                dir="ltr"
                className="truncate text-start text-xs text-gray-400 dark:text-slate-400"
              >
                {email}
              </p>
            )}
          </div>

          {profileLink && (
            <Link
              href={profileLink}
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-surface dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Icon name="swimmers" className="h-4 w-4" />
              {t("nav.profile")}
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-danger transition-colors hover:bg-red-50 dark:hover:bg-rose-950/60"
          >
            <Icon name="logout" className="h-4 w-4" />
            {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );
}
