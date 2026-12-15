"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/features/auth/session";
import { useTranslation } from "@/lib/i18n";
import type { UserRole } from "@/types";

interface AccountMenuProps {
  userName: string;
  email?: string;
  role: UserRole;
}

export default function AccountMenu({ userName, email, role }: AccountMenuProps) {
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

  const handleLogout = () => {
    setOpen(false);
    logout();
    router.replace("/login");
  };

  return (
    <div ref={wrapperRef} className="relative border-s border-gray-100 ps-2 sm:ps-4">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={t("nav.account")}
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent sm:gap-3"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface font-bold text-primary sm:h-10 sm:w-10">
          {userName.charAt(0).toUpperCase()}
        </span>
        <span className="hidden text-start sm:block">
          <span className="block text-sm font-bold text-primary">{userName}</span>
          <span className="block text-xs text-gray-400">{t(`role.${role}`)}</span>
        </span>
      </button>

      {open && (
        <div className="absolute end-0 top-full z-40 mt-2 w-60 rounded-2xl border border-gray-100 bg-white p-2 shadow-xl">
          <div className="border-b border-gray-100 px-3 py-3">
            <p className="truncate text-sm font-bold text-primary">{userName}</p>
            {email && (
              <p dir="ltr" className="truncate text-start text-xs text-gray-400">
                {email}
              </p>
            )}
          </div>

          {role === "admin" && (
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-surface"
            >
              <span aria-hidden="true">👤</span>
              {t("nav.profile")}
            </Link>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start text-sm font-semibold text-danger transition-colors hover:bg-red-50"
          >
            <span aria-hidden="true">🚪</span>
            {t("nav.logout")}
          </button>
        </div>
      )}
    </div>
  );
}
