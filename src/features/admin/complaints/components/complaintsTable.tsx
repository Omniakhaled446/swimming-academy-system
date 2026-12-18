"use client";

import { useMemo, useState } from "react";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import StatusBadge from "@/components/ui/statusBadge";
import DataTable, { type Column } from "@/components/shared/DataTable";
import Pagination from "@/components/shared/Pagination";
import SearchInput from "@/components/shared/SearchInput";
import { formatDate } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { Complaint } from "@/types";

const PAGE_SIZE = 10;

interface Props {
  complaints: Complaint[];
  onOpen: (complaint: Complaint) => void;
}

export default function ComplaintsTable({ complaints: items, onOpen }: Props) {
  const { t, language } = useTranslation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sender, setSender] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...items]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .filter(
        (item) =>
          (!q || `${item.submitterName} ${item.subject}`.toLowerCase().includes(q)) &&
          (!status || item.status === status) &&
          (!sender || item.submitterRole === sender)
      );
  }, [items, search, status, sender]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const reset = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };

  const columns: Column<Complaint>[] = [
    { key: "submitterName", header: t("complaints.sender") },
    {
      key: "submitterRole",
      header: t("complaints.type"),
      render: (_v, row) => t(row.submitterRole === "coach" ? "role.coach" : "role.swimmer"),
    },
    { key: "subject", header: t("complaints.subject") },
    { key: "createdAt", header: t("common.date"), render: (_v, row) => formatDate(row.createdAt, language) },
    { key: "status", header: t("common.status"), render: (_v, row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: t("common.actions"),
      render: (_v, row) => (
        <Button size="sm" variant="outline" onClick={() => onOpen(row)}>
          {t("complaints.viewDetails")}
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={reset(setSearch)} placeholder={t("complaints.search")} />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Select
            aria-label={t("common.status")}
            placeholder={t("complaints.allComplaints")}
            value={status}
            onChange={(e) => reset(setStatus)(e.target.value)}
            options={[
              { value: "pending", label: t("status.pending") },
              { value: "in_progress", label: t("status.in_progress") },
              { value: "resolved", label: t("status.resolved") },
              { value: "rejected", label: t("status.rejected") },
            ]}
          />
          <Select
            aria-label={t("complaints.type")}
            placeholder={t("complaints.allSenders")}
            value={sender}
            onChange={(e) => reset(setSender)(e.target.value)}
            options={[
              { value: "swimmer", label: t("role.swimmer") },
              { value: "coach", label: t("role.coach") },
            ]}
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={visible}
        rowKey={(row) => row.id}
        emptyMessage={t("complaints.empty")}
        minWidth={760}
      />
      <Pagination page={safePage} pageSize={PAGE_SIZE} total={filtered.length} onPageChange={setPage} />
    </div>
  );
}
