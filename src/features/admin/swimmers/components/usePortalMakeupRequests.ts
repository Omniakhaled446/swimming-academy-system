"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/session";
import { getSupabase } from "@/lib/supabase/client";

export interface PortalMakeupRequest {
  id: string;
  missed_session_key: string;
  missed_session_date: string;
  missed_group_id: number;
  requested_session_date: string;
  requested_group_id: number;
  status: "pending" | "approved" | "rejected" | "cancelled";
  created_at: string;
}

// The swimmer's own makeup requests, refreshed every 15 seconds and when the tab gets focus
export function usePortalMakeupRequests(): PortalMakeupRequest[] {
  const auth = useAuth();
  const profileId =
    auth.status === "authenticated" && auth.session.role === "swimmer" ? auth.session.id : undefined;
  const [requests, setRequests] = useState<PortalMakeupRequest[]>([]);

  useEffect(() => {
    if (!profileId) return;
    let active = true;

    const load = async () => {
      try {
        const { data, error } = await getSupabase()
          .from("portal_makeup_requests")
          .select(
            "id, missed_session_key, missed_session_date, missed_group_id, requested_session_date, requested_group_id, status, created_at"
          )
          .eq("swimmer_profile_id", profileId)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (active) setRequests((data ?? []) as PortalMakeupRequest[]);
      } catch {
        // keep the last list if the request fails
      }
    };

    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("focus", load);
    };
  }, [profileId]);

  return requests;
}
