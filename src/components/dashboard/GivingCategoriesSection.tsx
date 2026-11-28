/**
 * Giving categories — the "Give towards" list on the giving form. Admins add,
 * rename, reorder, hide and delete them; the public form reads active ones.
 */
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { PillButton } from "@/components/site/ui";
import { GIVING_CATEGORIES_KEY, type GivingCategoryRow } from "@/lib/givingCategories";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { Badge, ConfirmButton, EmptyState } from "./Primitives";
import { ErrorBanner, LoadingRow } from "./Table";
import { QUERY_KEYS } from "./shared";

const ADMIN_KEY = QUERY_KEYS.givingCategories;

const inputClass =
  "min-h-10 w-full rounded-2xl border border-border bg-secondary px-4 text-sm focus-visible:outline-2 focus-visible:outline-accent";

export function GivingCategoriesSection() {
  const queryClient = useQueryClient();
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ADMIN_KEY,
    enabled: isSupabaseConfigured,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("giving_categories")
        .select("*")
        .order("sort_order")
        .order("name");
      if (error) throw new Error(error.message);
      return (data ?? []) as GivingCategoryRow[];
    },
  });
  const rows = query.data ?? [];

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_KEY });
    queryClient.invalidateQueries({ queryKey: GIVING_CATEGORIES_KEY });
  };

  async function run(action: () => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    setActionError(null);
    const { error } = await action();
    setBusy(false);
    if (error) {
      setActionError(error.message.includes("duplicate") ? "A category with that name already exists." : error.message);
      return false;
    }
    refresh();
    return true;
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    const nextOrder = (rows.at(-1)?.sort_order ?? 0) + 10;
    const ok = await run(() => supabase.from("giving_categories").insert({ name, sort_order: nextOrder }));
    if (ok) setNewName("");
  }

  async function rename(row: GivingCategoryRow, name: string) {
    const trimmed = name.trim();
    if (!trimmed || trimmed === row.name) return;
    await run(() => supabase.from("giving_categories").update({ name: trimmed }).eq("id", row.id));
  }

  async function move(index: number, direction: -1 | 1) {
    const a = rows[index];
    const b = rows[index + direction];
    if (!a || !b) return;
    // Swap positions; fall back to index-based order if two rows share a number.
    const aOrder = a.sort_order === b.sort_order ? (index + direction) * 10 : b.sort_order;
    const bOrder = a.sort_order === b.sort_order ? index * 10 : a.sort_order;
    await run(async () => {
      const first = await supabase.from("giving_categories").update({ sort_order: aOrder }).eq("id", a.id);
      if (first.error) return first;
      return supabase.from("giving_categories").update({ sort_order: bOrder }).eq("id", b.id);
    });
  }

  if (query.isLoading) return <LoadingRow message="Loading giving categories…" />;
  if (query.isError) {
    return (
      <ErrorBanner
        message={`Giving categories aren't set up yet (${(query.error as Error).message}). Run supabase/03-november-2026-updates.sql in the Supabase SQL editor, then refresh. Until then the giving form uses its built-in list.`}
      />
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={add} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="new-giving-category">
          New category name
        </label>
        <input
          id="new-giving-category"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="e.g. Building Project"
          className={inputClass + " sm:max-w-sm"}
        />
        <PillButton type="submit" disabled={busy || !newName.trim()}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Plus className="size-4" aria-hidden="true" />}
          Add category
        </PillButton>
      </form>

      {actionError ? <ErrorBanner message={actionError} /> : null}

      {rows.length === 0 ? (
        <EmptyState message="No categories yet. Add one above. The giving form shows its built-in list until you do." />
      ) : (
        <ol className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
          {rows.map((row, i) => (
            <li key={row.id} className="flex flex-wrap items-center gap-3 bg-card px-4 py-3">
              <span className="w-6 text-right text-xs font-semibold text-muted-foreground tabular-nums">{i + 1}</span>
              <input
                defaultValue={row.name}
                aria-label={`Rename ${row.name}`}
                onBlur={(e) => void rename(row, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                }}
                className={inputClass + " min-w-[12rem] flex-1 " + (row.active ? "" : "text-muted-foreground line-through")}
              />
              {!row.active ? <Badge>Hidden</Badge> : null}
              <div className="ml-auto flex items-center gap-1.5">
                <IconButton label={`Move ${row.name} up`} disabled={busy || i === 0} onClick={() => void move(i, -1)}>
                  <ArrowUp className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton label={`Move ${row.name} down`} disabled={busy || i === rows.length - 1} onClick={() => void move(i, 1)}>
                  <ArrowDown className="size-4" aria-hidden="true" />
                </IconButton>
                <IconButton
                  label={row.active ? `Hide ${row.name} from the giving form` : `Show ${row.name} on the giving form`}
                  disabled={busy}
                  onClick={() => void run(() => supabase.from("giving_categories").update({ active: !row.active }).eq("id", row.id))}
                >
                  {row.active ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
                </IconButton>
                <ConfirmButton
                  label="Delete"
                  icon={<Trash2 className="size-3.5" aria-hidden="true" />}
                  variant="destructive"
                  onConfirm={() => void run(() => supabase.from("giving_categories").delete().eq("id", row.id))}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs text-muted-foreground">
        Order here is the order on the giving form. Hidden categories stay in your records but aren't offered to givers.
      </p>
    </div>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-accent"
    >
      {children}
    </button>
  );
}
