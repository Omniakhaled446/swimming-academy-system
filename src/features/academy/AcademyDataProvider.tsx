"use client";

import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/features/auth/session";
import { clearAcademy, dismissSyncError, loadAcademy, refreshAcademy } from "./sync";
import { useSyncStatus } from "./store";

/**
 * Loads the academy data from Supabase for the logged-in user and shows a
 * small banner while loading or when the database rejects something.
 */
export default function AcademyDataProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const status = useSyncStatus();

  const userId = auth.status === "authenticated" ? auth.session.id : null;
  const email = auth.status === "authenticated" ? auth.session.email : "";
  const role = auth.status === "authenticated" ? auth.session.role : null;
  const anonymous = auth.status === "anonymous";

  useEffect(() => {
    if (userId && role) loadAcademy({ id: userId, email, role });
    else if (anonymous) clearAcademy();
  }, [userId, email, role, anonymous]);

  return (
    <>
      {children}

      {status.phase === "loading" && (
        <div className="fixed bottom-4 start-4 z-50 rounded-full bg-sky-600 px-4 py-2 text-sm text-white shadow-lg">
          جارٍ تحميل البيانات… / Loading data…
        </div>
      )}

      {status.error && (
        <div
          role="alert"
          dir="ltr"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-2xl bg-red-600 p-4 text-sm text-white shadow-xl"
        >
          <p className="font-semibold">Database error / خطأ في قاعدة البيانات</p>
          <p className="mt-1 break-words opacity-90">{status.error}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                dismissSyncError();
                refreshAcademy();
              }}
              className="rounded-lg bg-white/20 px-3 py-1 font-medium hover:bg-white/30"
            >
              Retry / إعادة المحاولة
            </button>
            <button
              type="button"
              onClick={dismissSyncError}
              className="rounded-lg bg-white/20 px-3 py-1 font-medium hover:bg-white/30"
            >
              Close / إغلاق
            </button>
          </div>
        </div>
      )}
    </>
  );
}
