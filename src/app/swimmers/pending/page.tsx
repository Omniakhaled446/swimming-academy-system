"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

type PendingProfile = {
  id: string;
  full_name: string;
  created_at?: string;
};

const copy = {
  ar: {
    title: "طلبات انضمام السباحين",
    subtitle: "راجع الحسابات الجديدة ووافق عليها لتفعيل دخولهم إلى النظام",
    loading: "جاري تحميل الطلبات...",
    loadError: "تعذّر تحميل الطلبات. حاول تحديث الصفحة.",
    empty: "لا توجد طلبات انضمام معلّقة حالياً.",
    unnamed: "بدون اسم",
    approve: "موافقة",
    reject: "رفض",
    approveError: "حدث خطأ أثناء تفعيل الحساب.",
    rejectError: "حدث خطأ أثناء رفض الطلب.",
    approvedMsg: (name: string) => `تمت الموافقة على ${name} وتفعيل حسابه.`,
    rejectedMsg: (name: string) => `تم رفض وحذف طلب ${name}.`,
    locale: "ar-EG",
  },
  en: {
    title: "Pending Swimmer Requests",
    subtitle: "Review new accounts and approve them to enable system access",
    loading: "Loading requests...",
    loadError: "Could not load requests. Please refresh the page.",
    empty: "No pending registration requests right now.",
    unnamed: "Unnamed",
    approve: "Approve",
    reject: "Reject",
    approveError: "Failed to activate the account.",
    rejectError: "Failed to reject the request.",
    approvedMsg: (name: string) => `Approved ${name} and activated their account.`,
    rejectedMsg: (name: string) => `Rejected and removed ${name}'s request.`,
    locale: "en-US",
  },
} as const;

export default function PendingSwimmersPage() {
  const { language } = useTranslation();
  const text = language === "en" ? copy.en : copy.ar;

  const [requests, setRequests] = useState<PendingProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { data, error } = await getSupabase()
        .from("profiles")
        .select("id, full_name, created_at")
        .eq("role", "swimmer")
        .eq("is_active", false)
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        setMessage(text.loadError);
      } else {
        setRequests(data ?? []);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [text.loadError]);

  const handleApprove = async (item: PendingProfile) => {
    setBusyId(item.id);
    setMessage("");
    const supabase = getSupabase();

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ is_active: true })
      .eq("id", item.id);

    if (updateError) {
      setMessage(text.approveError);
      setBusyId(null);
      return;
    }

    const { data: existingSwimmer } = await supabase
      .from("swimmers")
      .select("id")
      .eq("profile_id", item.id)
      .maybeSingle();

    if (!existingSwimmer) {
      await supabase
        .from("swimmers")
        .insert({ profile_id: item.id, full_name: item.full_name });
    }

    const displayName = item.full_name || text.unnamed;
    setRequests((prev) => prev.filter((r) => r.id !== item.id));
    setMessage(text.approvedMsg(displayName));
    setBusyId(null);
  };

  const handleReject = async (item: PendingProfile) => {
    setBusyId(item.id);
    setMessage("");
    const supabase = getSupabase();

    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", item.id);

    if (error) {
      setMessage(text.rejectError);
      setBusyId(null);
      return;
    }

    const displayName = item.full_name || text.unnamed;
    setRequests((prev) => prev.filter((r) => r.id !== item.id));
    setMessage(text.rejectedMsg(displayName));
    setBusyId(null);
  };

  return (
    <div className="space-y-6 p-6 dark:bg-[#070d19]">
      <div>
        <h1 className="text-2xl font-bold text-primary dark:text-slate-100">{text.title}</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-slate-400">{text.subtitle}</p>
      </div>

      {message && (
        <div className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-sm text-primary dark:border-sky-900/70 dark:bg-[#0f172a] dark:text-slate-100">
          {message}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">{text.loading}</p>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-gray-100 bg-white p-8 text-center text-sm text-gray-500 dark:border-slate-800 dark:bg-[#0f172a] dark:text-slate-400">
          {text.empty}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#0f172a] dark:shadow-none"
            >
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-slate-100">
                  {item.full_name || text.unnamed}
                </h2>
                {item.created_at && (
                  <p className="mt-1 text-xs text-gray-400 dark:text-slate-500">
                    {new Date(item.created_at).toLocaleDateString(text.locale)}
                  </p>
                )}
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleApprove(item)}
                  className="flex-1 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  {text.approve}
                </button>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => handleReject(item)}
                  className="flex-1 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950"
                >
                  {text.reject}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
