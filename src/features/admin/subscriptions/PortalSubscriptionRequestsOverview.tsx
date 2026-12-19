"use client";

import { useCallback, useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { getSupabase } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

type SubscriptionRequest = {
  id: string;
  swimmer_id: string;
  total_sessions: number;
  price: number;
  created_at: string;
  swimmerName: string;
};

export default function PortalSubscriptionRequestsOverview() {
  const { t, language } = useTranslation();
  const [rows, setRows] = useState<SubscriptionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadRequests = useCallback(async () => {
    setError(false);
    try {
      const { data: requests, error: requestsError } = await getSupabase()
        .from("subscriptions")
        .select("id, swimmer_id, total_sessions, price, created_at")
        .eq("status", "pending_payment")
        .order("created_at", { ascending: false });
      if (requestsError) throw requestsError;

      const swimmerIds = [...new Set((requests ?? []).map((request) => request.swimmer_id))];
      let names = new Map<string, string>();
      if (swimmerIds.length > 0) {
        const { data: swimmers, error: swimmersError } = await getSupabase()
          .from("swimmers")
          .select("id, full_name")
          .in("id", swimmerIds);
        if (swimmersError) throw swimmersError;
        names = new Map((swimmers ?? []).map((swimmer) => [swimmer.id, swimmer.full_name]));
      }

      setRows((requests ?? []).map((request) => ({
        ...request,
        swimmerName: names.get(request.swimmer_id) ?? "—",
      })));
    } catch (loadError) {
      console.error("Could not load swimmer subscription requests", loadError);
      setRows([]);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
    const refresh = () => void loadRequests();
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [loadRequests]);

  const money = (amount: number) =>
    new Intl.NumberFormat(language === "ar" ? "ar-EG" : "en-EG", {
      style: "currency",
      currency: "EGP",
    }).format(amount);

  return (
    <section className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50/60 p-4 shadow-sm sm:p-6 dark:border-amber-900/60 dark:bg-amber-950/20">
      <div>
        <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("subs.requestTitle")}</h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">{t("subs.requestDescription")}</p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("subs.loadRequestsError")}</p>
      ) : loading && rows.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">{t("subs.noRequests")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-amber-200 dark:border-amber-900/60">
                <th className="px-3 py-2 font-semibold">{t("subs.requestSwimmer")}</th>
                <th className="px-3 py-2 font-semibold">{t("subs.requestPackage")}</th>
                <th className="px-3 py-2 font-semibold">{t("subs.requestPrice")}</th>
                <th className="px-3 py-2 font-semibold">{t("subs.requestDate")}</th>
                <th className="px-3 py-2 font-semibold">{t("common.status")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-b border-amber-100 last:border-0 dark:border-amber-900/40">
                  <td className="px-3 py-3 font-semibold">{row.swimmerName}</td>
                  <td className="px-3 py-3">{t("sp.sessionsN", { n: row.total_sessions })}</td>
                  <td className="px-3 py-3">{money(row.price)}</td>
                  <td className="px-3 py-3">{formatDate(row.created_at.slice(0, 10), language)}</td>
                  <td className="px-3 py-3">{t("status.pending")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
