"use client";

import { useCallback, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { useToast } from "@/components/shared/Toast";
import { addSwimmer } from "@/features/academy/actions";
import { useAcademy } from "@/features/academy/store";
import { formatDate } from "@/lib/format";
import { getSupabase } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

type RegistrationRequest = {
  id: string;
  profile_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
};

export default function SwimmerRegistrationRequestsOverview() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const academy = useAcademy();
  const [rows, setRows] = useState<RegistrationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reviewingId, setReviewingId] = useState("");

  const loadRequests = useCallback(async () => {
    setError(false);
    try {
      const { data, error: loadError } = await getSupabase()
        .from("swimmer_registration_requests")
        .select("id, profile_id, full_name, email, phone, created_at")
        .eq("status", "pending")
        .order("created_at", { ascending: false });
      if (loadError) throw loadError;
      setRows((data ?? []) as RegistrationRequest[]);
    } catch (loadError) {
      console.error("Could not load swimmer registration requests", loadError);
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

  const review = async (request: RegistrationRequest, status: "approved" | "rejected") => {
    setReviewingId(request.id);
    try {
      const { error: reviewError } = await getSupabase().rpc(
        "review_swimmer_registration_request",
        { p_request_id: request.id, p_status: status, p_notes: null }
      );
      if (reviewError) throw reviewError;

      if (status === "approved" && !academy.swimmers.some((swimmer) =>
        swimmer.profileId === request.profile_id ||
        (swimmer.fullName === request.full_name && swimmer.phone === request.phone)
      )) {
        const result = addSwimmer({
          profileId: request.profile_id,
          fullName: request.full_name,
          phone: request.phone ?? undefined,
        });
        if (!result.ok) throw new Error(t(result.error));
      }

      toast.success(t(status === "approved" ? "registration.approved" : "registration.rejected"));
      await loadRequests();
    } catch (reviewError) {
      console.error("Could not review swimmer registration request", reviewError);
      toast.error(t("registration.reviewError"));
    } finally {
      setReviewingId("");
    }
  };

  return (
    <section className="space-y-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 shadow-sm sm:p-6 dark:border-sky-900/60 dark:bg-sky-950/20">
      <div>
        <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("registration.title")}</h2>
        <p className="text-sm text-gray-600 dark:text-slate-400">{t("registration.description")}</p>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("registration.loadError")}</p>
      ) : loading && rows.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">{t("common.loading")}</p>
      ) : rows.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-slate-400">{t("registration.none")}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-sky-200 dark:border-sky-900/60">
                <th className="px-3 py-2 font-semibold">{t("registration.name")}</th>
                <th className="px-3 py-2 font-semibold">{t("common.email")}</th>
                <th className="px-3 py-2 font-semibold">{t("common.phone")}</th>
                <th className="px-3 py-2 font-semibold">{t("registration.date")}</th>
                <th className="px-3 py-2 font-semibold">{t("common.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((request) => (
                <tr key={request.id} className="border-b border-sky-100 last:border-0 dark:border-sky-900/40">
                  <td className="px-3 py-3 font-semibold">{request.full_name}</td>
                  <td dir="ltr" className="px-3 py-3 text-start">{request.email}</td>
                  <td dir="ltr" className="px-3 py-3 text-start">{request.phone ?? "—"}</td>
                  <td className="px-3 py-3">{formatDate(request.created_at.slice(0, 10), language)}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        loading={reviewingId === request.id}
                        disabled={Boolean(reviewingId && reviewingId !== request.id)}
                        onClick={() => void review(request, "approved")}
                      >
                        {t("registration.approve")}
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        loading={reviewingId === request.id}
                        disabled={Boolean(reviewingId && reviewingId !== request.id)}
                        onClick={() => void review(request, "rejected")}
                      >
                        {t("registration.reject")}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
