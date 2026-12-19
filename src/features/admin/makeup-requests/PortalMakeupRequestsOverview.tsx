"use client";

import { useCallback, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import DataTable, { type Column } from "@/components/shared/DataTable";
import { useToast } from "@/components/shared/Toast";
import StatusBadge from "@/components/ui/statusBadge";
import { GROUPS, groupLabel } from "@/components/swimmer/swimmerData";
import { formatDate } from "@/lib/format";
import { getSupabase } from "@/lib/supabase/client";
import { useTranslation } from "@/lib/i18n";

type RequestStatus = "pending" | "approved" | "rejected" | "cancelled";

interface PortalMakeupRequest {
  id: string;
  swimmer_profile_id: string;
  missed_session_key: string;
  missed_session_date: string;
  missed_group_id: number;
  requested_session_date: string;
  requested_group_id: number;
  status: RequestStatus;
  created_at: string;
  review_notes: string | null;
}

interface RequestRow extends PortalMakeupRequest {
  swimmerName: string;
}

export default function PortalMakeupRequestsOverview() {
  const { t, language } = useTranslation();
  const toast = useToast();
  const [rows, setRows] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reviewingId, setReviewingId] = useState("");
  const [refresh, setRefresh] = useState(0);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const { data: requests, error } = await getSupabase()
        .from("portal_makeup_requests")
        .select("id, swimmer_profile_id, missed_session_key, missed_session_date, missed_group_id, requested_session_date, requested_group_id, status, created_at, review_notes")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const requestRows = (requests ?? []) as PortalMakeupRequest[];
      const swimmerIds = [...new Set(requestRows.map((request) => request.swimmer_profile_id))];
      let names = new Map<string, string>();
      if (swimmerIds.length > 0) {
        const { data: profiles, error: profilesError } = await getSupabase()
          .from("profiles")
          .select("id, full_name")
          .in("id", swimmerIds);
        if (profilesError) throw profilesError;
        names = new Map((profiles ?? []).map((profile) => [profile.id, profile.full_name]));
      }

      setRows(requestRows.map((request) => ({
        ...request,
        swimmerName: names.get(request.swimmer_profile_id) ?? "—",
      })));
    } catch (error) {
      console.error("Could not load portal makeup requests", error);
      setLoadError(true);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests, refresh]);

  useEffect(() => {
    const refreshRequests = () => void loadRequests();
    const timer = window.setInterval(refreshRequests, 15_000);
    window.addEventListener("focus", refreshRequests);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshRequests);
    };
  }, [loadRequests]);

  const review = async (id: string, status: "approved" | "rejected") => {
    setReviewingId(id);
    try {
      const { error } = await getSupabase().rpc("review_portal_makeup_request", {
        p_request_id: id,
        p_status: status,
        p_notes: null,
      });
      if (error) throw error;
      toast.success(t(status === "approved" ? "makeupRequests.approved" : "makeupRequests.rejected"));
      setRefresh((value) => value + 1);
    } catch (error) {
      console.error("Could not review portal makeup request", error);
      toast.error(t("makeupRequests.reviewError"));
    } finally {
      setReviewingId("");
    }
  };

  const columns: Column<RequestRow>[] = [
    {
      key: "swimmerName",
      header: t("makeupRequests.swimmer"),
      render: (_value, row) => <span className="font-semibold text-primary dark:text-slate-100">{row.swimmerName}</span>,
    },
    {
      key: "missed",
      header: t("makeupRequests.missedSession"),
      render: (_value, row) => {
        const group = GROUPS.find((item) => item.id === row.missed_group_id);
        return (
          <div>
            <p>{formatDate(row.missed_session_date, language)}</p>
            {group && <p className="text-xs text-gray-500 dark:text-slate-400">{groupLabel(group, language)}</p>}
          </div>
        );
      },
    },
    {
      key: "requested",
      header: t("makeupRequests.requestedSession"),
      render: (_value, row) => {
        const group = GROUPS.find((item) => item.id === row.requested_group_id);
        return (
          <div>
            <p>{formatDate(row.requested_session_date, language)}</p>
            {group && <p className="text-xs text-gray-500 dark:text-slate-400">{groupLabel(group, language)}</p>}
          </div>
        );
      },
    },
    {
      key: "created_at",
      header: t("makeupRequests.submitted"),
      render: (_value, row) => formatDate(row.created_at.slice(0, 10), language),
    },
    {
      key: "status",
      header: t("common.status"),
      render: (_value, row) => <StatusBadge status={row.status} />,
    },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_value, row) => row.status === "pending" ? (
        <div className="flex gap-2">
          <Button
            size="sm"
            loading={reviewingId === row.id}
            disabled={Boolean(reviewingId && reviewingId !== row.id)}
            onClick={() => void review(row.id, "approved")}
          >
            {t("makeupRequests.approve")}
          </Button>
          <Button
            size="sm"
            variant="danger"
            loading={reviewingId === row.id}
            disabled={Boolean(reviewingId && reviewingId !== row.id)}
            onClick={() => void review(row.id, "rejected")}
          >
            {t("makeupRequests.reject")}
          </Button>
        </div>
      ) : (
        <span className="text-gray-400 dark:text-slate-500">{t("makeupRequests.reviewed")}</span>
      ),
    },
  ];

  if (loadError) {
    return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{t("makeupRequests.loadError")}</p>;
  }

  return (
    <DataTable
      columns={columns}
      data={rows}
      rowKey={(row) => row.id}
      emptyMessage={loading ? t("common.loading") : t("makeupRequests.none")}
      minWidth={900}
    />
  );
}
