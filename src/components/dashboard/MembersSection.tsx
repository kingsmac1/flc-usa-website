import { Download, Pencil, Trash2, UserPlus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PillButton } from "@/components/site/ui";
import { Badge, ConfirmButton, EmptyState, SearchInput } from "./Primitives";
import { ErrorBanner, LoadingRow, TableShell, Td, Th } from "./Table";
import { MINISTRY_OPTIONS, formatDate } from "./shared";
import { ministryLabel } from "@/data/ministries";
import { downloadCsv } from "./csv";
import { MemberForm, type MemberFormValues } from "./MemberForm";
import type { MemberRow } from "./types";

type Props = {
  rows: MemberRow[];
  isLoading: boolean;
  isError: boolean;
  error: string;

  /** Add/edit/delete are pastor-only — staff get the table exactly as before. */
  isPastor: boolean;
  formMode: "add" | "edit" | null;
  formValue: MemberFormValues;
  onFormChange: (patch: Partial<MemberFormValues>) => void;
  onOpenAdd: () => void;
  onOpenEdit: (row: MemberRow) => void;
  onCancelForm: () => void;
  onSubmitForm: (e: React.FormEvent) => void;
  onDelete: (id: string) => void;
  formSubmitting: boolean;
  formError: string | null;
  formSuccess: boolean;
};

export function MembersSection({
  rows,
  isLoading,
  isError,
  error,
  isPastor,
  formMode,
  formValue,
  onFormChange,
  onOpenAdd,
  onOpenEdit,
  onCancelForm,
  onSubmitForm,
  onDelete,
  formSubmitting,
  formError,
  formSuccess,
}: Props) {
  const [search, setSearch] = useState("");
  const [ministryFilter, setMinistryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const formRef = useRef<HTMLDivElement>(null);
  const [sortKey, setSortKey] = useState<"full_name" | "created_at" | "email" | "visitor_status">(
    "created_at",
  );

  useEffect(() => {
    if (formMode !== "edit") return;
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [formMode]);

  const filtered = rows.filter((r) => {
    if (search) {
      const q = search.toLowerCase();
      if (
        !(r.full_name || "").toLowerCase().includes(q) &&
        !(r.email || "").toLowerCase().includes(q) &&
        !(r.phone || "").toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (statusFilter && r.visitor_status !== statusFilter) return false;
    if (ministryFilter) {
      if (!r.ministry_interests || !r.ministry_interests.includes(ministryFilter)) return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortKey] ?? "";
    const bv = b[sortKey] ?? "";
    if (sortKey === "created_at") {
      return new Date(bv as string).getTime() - new Date(av as string).getTime();
    }
    return String(av).localeCompare(String(bv));
  });

  const exportCsv = () => {
    const header = ["Full name", "Email", "Phone", "Visitor status", "Ministries", "Joined"];
    const lines = [
      header,
      ...sorted.map((r) => [
        r.full_name ?? "",
        r.email ?? "",
        r.phone ?? "",
        r.visitor_status ?? "",
        (r.ministry_interests ?? []).join("; "),
        formatDate(r.created_at),
      ]),
    ];
    downloadCsv("members.csv", lines);
  };

  if (isError) return <ErrorBanner message={error} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or phone"
          fullWidth
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-10 rounded-2xl border border-border bg-secondary px-3 text-sm focus-visible:outline-2 focus-visible:outline-accent"
        >
          <option value="">All visitor statuses</option>
          <option value="first_time">First-time visitor</option>
          <option value="attending">Already attending</option>
        </select>
        <select
          value={ministryFilter}
          onChange={(e) => setMinistryFilter(e.target.value)}
          className="min-h-10 rounded-2xl border border-border bg-secondary px-3 text-sm focus-visible:outline-2 focus-visible:outline-accent"
        >
          <option value="">All ministries</option>
          {MINISTRY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <PillButton
          type="button"
          variant="outline"
          onClick={exportCsv}
          disabled={sorted.length === 0}
        >
          <Download className="size-4" aria-hidden="true" />
          Export CSV
        </PillButton>
        {isPastor ? (
          <PillButton type="button" onClick={onOpenAdd} className="ml-auto">
            <UserPlus className="size-4" aria-hidden="true" />
            Add member
          </PillButton>
        ) : null}
      </div>

      {isPastor && formMode ? (
        <div ref={formRef}>
          <MemberForm
            mode={formMode}
            value={formValue}
            onChange={onFormChange}
            onSubmit={onSubmitForm}
            onCancel={onCancelForm}
            submitting={formSubmitting}
            error={formError}
            success={formSuccess}
          />
        </div>
      ) : null}

      {isLoading ? (
        <LoadingRow message="Loading members…" />
      ) : sorted.length === 0 ? (
        <EmptyState message="No members yet." />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <Th
                sortKey="full_name"
                currentSort={sortKey}
                onSort={(k) => setSortKey(k as "full_name")}
              >
                Full name
              </Th>
              <Th sortKey="email" currentSort={sortKey} onSort={(k) => setSortKey(k as "email")}>
                Email
              </Th>
              <Th
                sortKey="visitor_status"
                currentSort={sortKey}
                onSort={(k) => setSortKey(k as "visitor_status")}
              >
                Visitor status
              </Th>
              <Th>Phone</Th>
              <Th>Ministry interests</Th>
              <Th
                sortKey="created_at"
                currentSort={sortKey}
                onSort={(k) => setSortKey(k as "created_at")}
              >
                Joined
              </Th>
              {isPastor ? <Th align="right">Actions</Th> : null}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <Td>
                  <p className="font-semibold">{r.full_name || "—"}</p>
                </Td>
                <Td>
                  {r.email ? (
                    <a href={`mailto:${r.email}`} className="text-primary hover:underline">
                      {r.email}
                    </a>
                  ) : (
                    "—"
                  )}
                </Td>
                <Td>
                  {r.visitor_status ? <Badge>{r.visitor_status.replace("_", " ")}</Badge> : "—"}
                </Td>
                <Td>{r.phone || "—"}</Td>
                <Td>
                  {(r.ministry_interests ?? []).length === 0 ? (
                    "—"
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {r.ministry_interests!.map((m) => {
                        const label = ministryLabel(m);
                        return (
                          <span
                            key={m}
                            title={label}
                            className="inline-flex items-center rounded-full border border-border bg-secondary px-2 py-0.5 text-xs"
                          >
                            {label}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </Td>
                <Td>{formatDate(r.created_at)}</Td>
                {isPastor ? (
                  <Td align="right">
                    <div className="flex justify-end gap-2">
                      <PillButton type="button" variant="outline" onClick={() => onOpenEdit(r)}>
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </PillButton>
                      <ConfirmButton
                        label="Delete"
                        confirmLabel="Confirm delete"
                        variant="destructive"
                        icon={<Trash2 className="size-3.5" aria-hidden="true" />}
                        onConfirm={() => onDelete(r.id)}
                      />
                    </div>
                  </Td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}
