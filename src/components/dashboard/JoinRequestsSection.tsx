/**
 * Ministry unit and cell requests from the Ministries page.
 */
import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Badge, ConfirmButton, EmptyState } from "./Primitives";
import { ErrorBanner, LoadingRow, TableShell, Td, Th } from "./Table";
import { QUERY_KEYS, formatDateTime } from "./shared";
import type { MinistryJoinRequestRow } from "./types";

const JOIN_REQUESTS_KEY = QUERY_KEYS.joinRequests;

const FILTERS = [
  { value: "all", label: "All" },
  { value: "unit", label: "Ministry units" },
  { value: "cell", label: "Cells" },
] as const;

export function JoinRequestsSection() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");

  const query = useQuery({
    queryKey: JOIN_REQUESTS_KEY,
    enabled: isSupabaseConfigured,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("ministry_join_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);
      if (error) throw new Error(error.message);
      return (data ?? []) as MinistryJoinRequestRow[];
    },
  });

  const rows = useMemo(
    () => (query.data ?? []).filter((r) => filter === "all" || r.kind === filter),
    [query.data, filter],
  );

  async function remove(id: string) {
    const { error } = await supabase.from("ministry_join_requests").delete().eq("id", id);
    if (error) {
      console.error("Failed to delete join request:", error.message);
      return;
    }
    queryClient.invalidateQueries({ queryKey: JOIN_REQUESTS_KEY });
  }

  if (query.isLoading) return <LoadingRow message="Loading requests…" />;
  if (query.isError) {
    return (
      <ErrorBanner
        message={`Requests can't load yet (${(query.error as Error).message}). Run supabase/03-november-2026-updates.sql in the Supabase SQL editor, then refresh.`}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter requests">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "min-h-9 rounded-full border px-4 text-xs font-semibold transition-colors",
              filter === f.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-secondary",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <EmptyState message="No requests yet. They appear here when someone uses the forms on the Ministries page." />
      ) : (
        <TableShell>
          <thead>
            <tr className="border-b border-border">
              <Th>Joining</Th>
              <Th>Name</Th>
              <Th>Contact</Th>
              <Th>Notes</Th>
              <Th>Sent</Th>
              <Th align="right">Actions</Th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.id}>
                <Td>
                  <Badge tone={r.kind === "cell" ? "gold" : "light"}>{r.kind === "cell" ? "Cell" : "Unit"}</Badge>
                  <p className="mt-1 font-semibold text-foreground">{r.choice}</p>
                  {r.other_detail ? <p className="text-xs text-muted-foreground">{r.other_detail}</p> : null}
                </Td>
                <Td>
                  <p className="font-semibold text-foreground">{r.name}</p>
                </Td>
                <Td>
                  <a className="block hover:underline" href={`mailto:${r.email}`}>
                    {r.email}
                  </a>
                  {r.phone ? (
                    <a className="block text-xs text-muted-foreground hover:underline" href={`tel:${r.phone}`}>
                      {r.phone}
                    </a>
                  ) : null}
                </Td>
                <Td>
                  <p className="line-clamp-3 max-w-xs text-foreground/90">{r.notes || "—"}</p>
                </Td>
                <Td>{formatDateTime(r.created_at)}</Td>
                <Td align="right">
                  <ConfirmButton
                    label="Delete"
                    icon={<Trash2 className="size-3.5" aria-hidden="true" />}
                    variant="destructive"
                    onConfirm={() => void remove(r.id)}
                  />
                </Td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}
    </div>
  );
}
