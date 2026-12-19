"use client";

import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import Modal from "@/components/shared/Modal";
import StatCard from "@/components/shared/StatCard";
import { useTranslation } from "@/lib/i18n";
import { getSupabase } from "@/lib/supabase/client";
import type { Complaint, ComplaintStatus } from "@/types";
import ComplaintDetails from "./ComplaintDetails";
import ComplaintsTable from "./complaintsTable";

type ComplaintRow = {
  id: string;
  submitted_by: string;
  subject: string;
  description: string;
  status: string;
  admin_response: string | null;
  created_at: string;
  resolved_at: string | null;
};

type ProfileRow = {
  id: string;
  full_name: string;
  role: string;
};

function mapStatus(status: string): ComplaintStatus {
  switch (status) {
    case "open":
    case "pending":
      return "pending";
    case "in_progress":
      return "in_progress";
    case "resolved":
      return "resolved";
    case "closed":
    case "rejected":
      return "rejected";
    default:
      throw new Error(`Unknown complaint status: ${status}`);
  }
}

export default function ComplaintsOverview() {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadComplaints() {
      setLoading(true);
      setLoadError(false);
      try {
        const supabase = getSupabase();
        const { data: rows, error } = await supabase
          .from("complaints")
          .select("id, submitted_by, subject, description, status, admin_response, created_at, resolved_at")
          .order("created_at", { ascending: false });
        if (error) throw error;

        const complaintRows = (rows ?? []) as ComplaintRow[];
        const submitterIds = [...new Set(complaintRows.map((row) => row.submitted_by))];
        const profilesById = new Map<string, ProfileRow>();

        if (submitterIds.length > 0) {
          const { data: profiles, error: profilesError } = await supabase
            .from("profiles")
            .select("id, full_name, role")
            .in("id", submitterIds);
          if (profilesError) throw profilesError;
          for (const profile of (profiles ?? []) as ProfileRow[]) {
            profilesById.set(profile.id, profile);
          }
        }

        const mapped = complaintRows.map((row): Complaint => {
          const profile = profilesById.get(row.submitted_by);
          if (!profile || (profile.role !== "coach" && profile.role !== "swimmer")) {
            throw new Error(`Complaint ${row.id} has no valid submitter profile`);
          }
          return {
            id: row.id,
            submittedBy: row.submitted_by,
            submitterName: profile.full_name,
            submitterRole: profile.role,
            subject: row.subject,
            message: row.description,
            status: mapStatus(row.status),
            adminResponse: row.admin_response ?? undefined,
            createdAt: row.created_at,
            resolvedAt: row.resolved_at ?? undefined,
          };
        });

        if (active) setComplaints(mapped);
      } catch (error) {
        console.error("Could not load complaints", error);
        if (active) setLoadError(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadComplaints();
    return () => {
      active = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    let supabase: ReturnType<typeof getSupabase>;
    try {
      supabase = getSupabase();
    } catch (error) {
      console.error("Could not subscribe to complaint updates", error);
      return;
    }

    const channel = supabase
      .channel("admin-complaints")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "complaints" },
        () => setRefreshKey((current) => current + 1)
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(`Complaint update subscription failed: ${status}`);
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(
      () => setRefreshKey((current) => current + 1),
      15000
    );
    return () => window.clearInterval(timer);
  }, []);

  const open = complaints.find((complaint) => complaint.id === openId);
  const count = (status: ComplaintStatus) =>
    complaints.filter((complaint) => complaint.status === status).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title={t("complaints.total")} value={complaints.length} icon="💬" />
        <StatCard title={t("complaints.newOnes")} value={count("pending")} tone="warning" icon="🆕" />
        <StatCard title={t("status.in_progress")} value={count("in_progress")} icon="🛠️" />
        <StatCard title={t("status.resolved")} value={count("resolved")} tone="success" icon="✅" />
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-primary dark:text-slate-100">{t("complaints.all")}</h2>
          <p className="text-sm text-gray-500 dark:text-slate-400">{t("complaints.allDescription")}</p>
        </div>
        {loading ? (
          <p role="status" className="text-sm text-gray-500 dark:text-slate-400">
            {t("complaints.loading")}
          </p>
        ) : loadError ? (
          <div role="alert" className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-danger dark:text-rose-400">{t("complaints.loadFailed")}</p>
            <Button variant="outline" onClick={() => setRefreshKey((current) => current + 1)}>
              {t("complaints.retry")}
            </Button>
          </div>
        ) : (
          <ComplaintsTable complaints={complaints} onOpen={(complaint) => setOpenId(complaint.id)} />
        )}
      </section>

      <Modal open={Boolean(open)} title={t("complaints.details")} onClose={() => setOpenId(null)} size="lg">
        {open && (
          <ComplaintDetails
            key={open.id}
            complaint={open}
            onClose={() => setOpenId(null)}
            onSaved={(updated) => {
              setComplaints((current) =>
                current.map((item) => (item.id === updated.id ? updated : item))
              );
              setOpenId(null);
            }}
          />
        )}
      </Modal>
    </div>
  );
}
