/**
 * Website content editor — every text and image on the public pages, grouped
 * by page (see src/lib/content.tsx). Edits are saved as overrides in the
 * `site_content` table; setting a field back to its default removes the
 * override. The site re-reads content on every page load.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { Check, ExternalLink, ImageUp, Loader2, RotateCcw } from "lucide-react";
import { PillButton } from "@/components/site/ui";
import { CONTENT_FIELDS, CONTENT_PAGES, type ContentField } from "@/lib/content";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Badge } from "./Primitives";
import { ErrorBanner, LoadingRow } from "./Table";
import { QUERY_KEYS } from "./shared";

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-border bg-secondary px-4 py-2.5 text-sm font-normal focus-visible:outline-2 focus-visible:outline-accent";

const TYPE_HINT: Partial<Record<ContentField["type"], string>> = {
  paragraphs: "Leave a blank line between paragraphs.",
  lines: "One item per line.",
};

async function uploadImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const path = `site/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from("cms-media").upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from("cms-media").getPublicUrl(path).data.publicUrl;
}

export function SiteContentSection() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [pageId, setPageId] = useState(CONTENT_PAGES[0]!.id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const query = useQuery({
    queryKey: QUERY_KEYS.siteContent,
    enabled: isSupabaseConfigured,
    retry: false,
    queryFn: async () => {
      const { data, error } = await supabase.from("site_content").select("key, value");
      if (error) throw new Error(error.message);
      return Object.fromEntries((data ?? []).map((r) => [r.key as string, r.value as string])) as Record<string, string>;
    },
  });
  const saved = query.data ?? {};
  const page = CONTENT_PAGES.find((p) => p.id === pageId) ?? CONTENT_PAGES[0]!;

  const current = (key: string) => drafts[key] ?? saved[key] ?? CONTENT_FIELDS[key]?.default ?? "";
  const changedKeys = Object.keys(drafts).filter((k) => drafts[k] !== (saved[k] ?? CONTENT_FIELDS[k]?.default ?? ""));
  const editedCount = (pid: string) =>
    CONTENT_PAGES.find((p) => p.id === pid)!
      .groups.flatMap((g) => g.fields)
      .filter((fl) => saved[fl.key] !== undefined && saved[fl.key] !== fl.default).length;

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (changedKeys.length === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [changedKeys.length]);

  async function save() {
    setSaving(true);
    setSaveError(null);
    const upserts = changedKeys
      .filter((k) => drafts[k]!.trim() !== "" && drafts[k] !== CONTENT_FIELDS[k]?.default)
      .map((k) => ({ key: k, value: drafts[k]!, updated_at: new Date().toISOString() }));
    const resets = changedKeys.filter((k) => drafts[k]!.trim() === "" || drafts[k] === CONTENT_FIELDS[k]?.default);
    try {
      if (upserts.length) {
        const { error } = await supabase.from("site_content").upsert(upserts, { onConflict: "key" });
        if (error) throw new Error(error.message);
      }
      if (resets.length) {
        const { error } = await supabase.from("site_content").delete().in("key", resets);
        if (error) throw new Error(error.message);
      }
      setDrafts({});
      setSavedAt(Date.now());
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.siteContent });
      // Re-run the root loader so the site (and any open preview) picks up the change.
      void router.invalidate();
    } catch (err) {
      setSaveError(`Changes weren't saved: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  }

  if (query.isLoading) return <LoadingRow message="Loading website content…" />;
  if (query.isError) {
    return (
      <ErrorBanner
        message={`Website content can't be edited yet (${(query.error as Error).message}). Run supabase/03-november-2026-updates.sql in the Supabase SQL editor, then refresh. The website keeps showing its built-in text until then.`}
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <nav aria-label="Website pages" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
        {CONTENT_PAGES.map((p) => {
          const on = p.id === pageId;
          const edited = editedCount(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPageId(p.id)}
              aria-current={on ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                on ? "bg-primary font-semibold text-primary-foreground" : "bg-secondary hover:bg-secondary/70",
              )}
            >
              <span>{p.label}</span>
              {edited > 0 ? (
                <span className={cn("rounded-full px-2 text-[10px] font-semibold", on ? "bg-primary-foreground/20" : "bg-card text-muted-foreground")}>
                  {edited}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold">{page.label}</h2>
          {page.path ? (
            <a
              href={page.path}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              View page <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="mt-5 space-y-6">
          {page.groups.map((group) => (
            <fieldset key={group.title} className="rounded-3xl border border-border p-5">
              <legend className="px-2 text-sm font-semibold">{group.title}</legend>
              <div className="grid gap-5">
                {group.fields.map((field) => (
                  <FieldEditor
                    key={field.key}
                    field={field}
                    value={current(field.key)}
                    isEdited={saved[field.key] !== undefined && saved[field.key] !== field.default}
                    isDirty={changedKeys.includes(field.key)}
                    onChange={(v) => setDrafts((d) => ({ ...d, [field.key]: v }))}
                  />
                ))}
              </div>
            </fieldset>
          ))}
        </div>

        <div className="sticky bottom-24 z-10 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
          <PillButton type="button" onClick={() => void save()} disabled={saving || changedKeys.length === 0}>
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Check className="size-4" aria-hidden="true" />}
            {saving ? "Publishing…" : changedKeys.length ? `Publish ${changedKeys.length} change${changedKeys.length === 1 ? "" : "s"}` : "No changes"}
          </PillButton>
          {changedKeys.length ? (
            <button type="button" onClick={() => setDrafts({})} className="text-sm font-semibold text-muted-foreground hover:text-foreground">
              Discard
            </button>
          ) : null}
          <p aria-live="polite" className="text-xs text-muted-foreground">
            {saveError ? (
              <span className="text-destructive">{saveError}</span>
            ) : savedAt && changedKeys.length === 0 ? (
              "Published — the website now shows these changes."
            ) : changedKeys.length ? (
              "Unpublished changes stay in this tab until you publish."
            ) : null}
          </p>
        </div>
      </div>
    </div>
  );
}

function FieldEditor({
  field,
  value,
  isEdited,
  isDirty,
  onChange,
}: {
  field: ContentField;
  value: string;
  isEdited: boolean;
  isDirty: boolean;
  onChange: (v: string) => void;
}) {
  const id = `content-${field.key}`;
  const hint = field.help ?? TYPE_HINT[field.type];
  const isDefault = value === field.default;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {field.label}
        </label>
        {isDirty ? <Badge tone="gold">Unpublished</Badge> : isEdited ? <Badge>Edited</Badge> : null}
        {!isDefault ? (
          <button
            type="button"
            onClick={() => onChange(field.default)}
            className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset to original
          </button>
        ) : null}
      </div>
      {field.type === "image" ? (
        <ImageField id={id} value={value} onChange={onChange} />
      ) : field.type === "text" || field.type === "url" ? (
        <input id={id} type={field.type === "url" ? "url" : "text"} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
      ) : (
        <textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={field.type === "paragraphs" ? Math.min(14, Math.max(5, value.split("\n").length + 2)) : field.type === "lines" ? Math.max(3, value.split("\n").length + 1) : 3}
          className={inputClass}
        />
      )}
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => value, [value]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file (JPG, PNG or WebP).");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      setError(`Upload failed: ${(err as Error).message}`);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="mt-1.5 flex flex-col gap-3 sm:flex-row sm:items-start">
      <img src={preview} alt="" className="h-28 w-40 shrink-0 rounded-2xl border border-border bg-secondary object-cover" />
      <div className="min-w-0 flex-1">
        <input ref={fileRef} type="file" accept="image/*" className="sr-only" id={`${id}-file`} onChange={(e) => void onFile(e.target.files?.[0])} />
        <label
          htmlFor={`${id}-file`}
          className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold hover:bg-secondary has-[:focus-visible]:outline-2"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <ImageUp className="size-4" aria-hidden="true" />}
          {uploading ? "Uploading…" : "Upload new image"}
        </label>
        <label htmlFor={id} className="mt-3 block text-xs font-semibold text-muted-foreground">
          Or paste an image link
        </label>
        <input id={id} type="url" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />
        {error ? <p role="alert" className="mt-1 text-xs text-destructive">{error}</p> : null}
      </div>
    </div>
  );
}
