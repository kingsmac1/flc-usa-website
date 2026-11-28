/**
 * Block email builder (Messaging → Builder): blocks on the left, a live
 * preview of the branded email in the middle (drag to reorder, click to
 * select), the selected block's settings on the right. Saved emails are
 * reusable groups of blocks. Ported from the Uforo Abia / JZE dashboards.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Blocks,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Columns2,
  Copy,
  GripVertical,
  Heading,
  Image as ImageIcon,
  Minus,
  Monitor,
  MousePointerClick,
  MoveVertical,
  Pilcrow,
  Save,
  Share2,
  Smartphone,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useSiteInfo } from "@/lib/siteInfo";
import {
  BLOCK_LABELS,
  EMAIL_COLORS,
  EMAIL_CONTENT_WIDTH,
  EMAIL_SERIF,
  makeBlock,
  regenerateIds,
  type BlockAlign,
  type BlockType,
  type EmailBlock,
  type NestedColumnBlock,
} from "@/lib/email-blocks";
import { RichTextEditor } from "./RichTextEditor";

const BLOCK_DEFS: { type: BlockType; icon: typeof Heading }[] = [
  { type: "heading", icon: Heading },
  { type: "paragraph", icon: Pilcrow },
  { type: "image", icon: ImageIcon },
  { type: "button", icon: MousePointerClick },
  { type: "divider", icon: Minus },
  { type: "spacer", icon: MoveVertical },
  { type: "social", icon: Share2 },
  { type: "columns", icon: Columns2 },
];

const NESTED_BLOCK_TYPES = ["heading", "paragraph", "button"] as const;
const BUTTON_SWATCHES = [EMAIL_COLORS.navy, EMAIL_COLORS.deep, "#b8862b"];

const field =
  "w-full rounded-xl border border-border bg-card px-2.5 py-2 text-xs outline-none transition-colors focus:border-primary";
const fieldLabel = "mb-1 block text-[11px] font-semibold text-muted-foreground";
const segBtn = (on: boolean) =>
  `flex-1 rounded-lg border py-1.5 text-[11px] font-semibold capitalize transition-colors ${on ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/40"}`;

type SavedEmail = { id: string; name: string; blocks: EmailBlock[]; created_at: string };

async function uploadEmailImage(file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const path = `email/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from("cms-media").upload(path, file, { upsert: false });
  if (error) throw new Error(error.message);
  return supabase.storage.from("cms-media").getPublicUrl(path).data.publicUrl;
}

function AlignPicker({ value, onChange, options }: { value: BlockAlign; onChange: (a: BlockAlign) => void; options?: BlockAlign[] }) {
  return (
    <div className="flex gap-1">
      {(options ?? (["left", "center", "right"] as const)).map((a) => (
        <button key={a} type="button" onClick={() => onChange(a)} className={segBtn(value === a)}>
          {a}
        </button>
      ))}
    </div>
  );
}

/** A text block's editor keeps its own Visual/HTML toggle. */
function ParagraphEditor({ html, onChange }: { html: string; onChange: (html: string) => void }) {
  const [mode, setMode] = useState<"visual" | "html">("visual");
  return <RichTextEditor mode={mode} onModeChange={setMode} value={html} onChange={onChange} minHeightClassName="min-h-24" />;
}

/** A cell inside a Columns block: heading, plain text or a button. */
function NestedBlockPreview({ block, onUpdate }: { block: NestedColumnBlock; onUpdate: (patch: Record<string, unknown>) => void }) {
  if (block.type === "heading") {
    return (
      <input
        value={block.text}
        onChange={(e) => onUpdate({ text: e.target.value })}
        placeholder="Heading"
        style={{ fontFamily: EMAIL_SERIF }}
        className="w-full bg-transparent px-0.5 text-base font-bold outline-none"
      />
    );
  }
  if (block.type === "paragraph") {
    return (
      <textarea
        // Plain text in a column: the full rich editor isn't usable in a narrow cell.
        value={block.html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")}
        onChange={(e) =>
          onUpdate({
            html: e.target.value
              .split("\n")
              .map((l) => l.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!))
              .join("<br/>"),
          })
        }
        rows={3}
        placeholder="Text…"
        className="w-full resize-none bg-transparent px-0.5 text-xs leading-relaxed outline-none"
      />
    );
  }
  return (
    <div className="space-y-1">
      <input value={block.label} onChange={(e) => onUpdate({ label: e.target.value })} placeholder="Button label" className={field} />
      <input value={block.link} onChange={(e) => onUpdate({ link: e.target.value })} placeholder="https://" className={field} />
    </div>
  );
}

/** How a block looks in the canvas. Headings and text are edited in place; the rest from the settings panel. */
function BlockPreview({
  block,
  onUpdate,
  uploading,
  onUploadImage,
  socialLabels,
}: {
  block: EmailBlock;
  onUpdate: (patch: Record<string, unknown>) => void;
  uploading: boolean;
  onUploadImage: (file: File) => void;
  socialLabels: string[];
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  switch (block.type) {
    case "heading":
      return (
        <input
          value={block.text}
          onChange={(e) => onUpdate({ text: e.target.value })}
          placeholder="Your headline here"
          aria-label="Heading text"
          style={{ fontSize: block.level === "h1" ? 28 : block.level === "h2" ? 22 : 18, textAlign: block.align, fontFamily: EMAIL_SERIF, color: EMAIL_COLORS.text }}
          className="w-full bg-transparent px-1 py-1 font-bold leading-tight outline-none"
        />
      );
    case "paragraph":
      return <ParagraphEditor html={block.html} onChange={(html) => onUpdate({ html })} />;
    case "image":
      return (
        <div style={{ textAlign: block.align }}>
          {block.src ? (
            <img src={block.src} alt={block.alt} style={{ width: `${block.width}%`, maxWidth: "100%" }} className="inline-block rounded-xl" />
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border py-8 text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <Upload className="size-5" aria-hidden="true" />
              <span className="text-xs font-semibold">{uploading ? "Uploading…" : "Click to upload an image"}</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUploadImage(f);
              e.target.value = "";
            }}
          />
        </div>
      );
    case "button":
      return (
        <div style={{ textAlign: block.align }}>
          <span style={{ background: block.color }} className="inline-block rounded-full px-6 py-3 text-sm font-bold text-white">
            {block.label || "Click here"}
          </span>
        </div>
      );
    case "divider":
      return <hr style={{ border: "none", borderTop: `${block.thickness}px solid ${block.color}`, margin: `${block.spacing}px 0` }} />;
    case "spacer":
      return (
        <div style={{ height: Math.max(block.height, 20) }} className="grid place-items-center rounded-lg border border-dashed border-border text-[10px] text-muted-foreground">
          {block.height}px space
        </div>
      );
    case "social":
      return (
        <div style={{ textAlign: block.align }}>
          {socialLabels.map((label) => (
            <span
              key={label}
              className="m-1 inline-block rounded-full border px-3.5 py-2 text-[13px] font-bold"
              style={{ borderColor: EMAIL_COLORS.border, color: EMAIL_COLORS.navy }}
            >
              {label}
            </span>
          ))}
        </div>
      );
    case "columns": {
      const setCols = (next: NestedColumnBlock[][]) => onUpdate({ columns: next });
      return (
        <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${block.columns.length}, 1fr)` }}>
          {block.columns.map((col, ci) => (
            <div key={ci} className="min-h-[70px] space-y-2 rounded-lg border border-dashed border-border p-2">
              {col.map((nested) => (
                <div key={nested.id} className="group/nested relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCols(block.columns.map((c, i) => (i === ci ? c.filter((b) => b.id !== nested.id) : c)));
                    }}
                    className="absolute -right-2 -top-2 z-10 hidden rounded-full bg-primary p-0.5 text-primary-foreground group-hover/nested:flex"
                    aria-label="Remove"
                  >
                    <X className="size-2.5" aria-hidden="true" />
                  </button>
                  <NestedBlockPreview
                    block={nested}
                    onUpdate={(patch) =>
                      setCols(
                        block.columns.map((c, i) =>
                          i === ci ? c.map((b) => (b.id === nested.id ? ({ ...b, ...patch } as NestedColumnBlock) : b)) : c,
                        ),
                      )
                    }
                  />
                </div>
              ))}
              <div className="flex gap-1">
                {NESTED_BLOCK_TYPES.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCols(block.columns.map((c, i) => (i === ci ? [...c, makeBlock(t) as NestedColumnBlock] : c)));
                    }}
                    className="flex-1 rounded-md border border-border py-1 text-[10px] font-semibold text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                  >
                    + {BLOCK_LABELS[t]}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
  }
}

/** Settings for the selected block. */
function BlockSettings({ block, onUpdate }: { block: EmailBlock; onUpdate: (patch: Record<string, unknown>) => void }) {
  switch (block.type) {
    case "heading":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Size</span>
            <div className="flex gap-1">
              {(["h1", "h2", "h3"] as const).map((l) => (
                <button key={l} type="button" onClick={() => onUpdate({ level: l })} className={segBtn(block.level === l)}>
                  {l === "h1" ? "Large" : l === "h2" ? "Medium" : "Small"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className={fieldLabel}>Align</span>
            <AlignPicker value={block.align} onChange={(align) => onUpdate({ align })} options={["left", "center"]} />
          </div>
        </div>
      );
    case "paragraph":
      return <p className="text-xs text-muted-foreground">Type straight into the block. Use its toolbar to format text, or switch to HTML.</p>;
    case "image":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Image address</span>
            <input value={block.src} onChange={(e) => onUpdate({ src: e.target.value })} placeholder="https:// (or upload in the canvas)" className={field} />
          </div>
          <div>
            <span className={fieldLabel}>Description</span>
            <input value={block.alt} onChange={(e) => onUpdate({ alt: e.target.value })} placeholder="What the image shows" className={field} />
          </div>
          <div>
            <span className={fieldLabel}>Link when clicked (optional)</span>
            <input value={block.link} onChange={(e) => onUpdate({ link: e.target.value })} placeholder="https://" className={field} />
          </div>
          <div>
            <span className={fieldLabel}>Width · {block.width}%</span>
            <input type="range" min={25} max={100} step={5} value={block.width} onChange={(e) => onUpdate({ width: Number(e.target.value) })} className="w-full accent-primary" />
          </div>
          <div>
            <span className={fieldLabel}>Align</span>
            <AlignPicker value={block.align} onChange={(align) => onUpdate({ align })} />
          </div>
          {block.src ? (
            <button type="button" onClick={() => onUpdate({ src: "" })} className="text-xs font-semibold text-muted-foreground hover:text-foreground hover:underline">
              Remove image
            </button>
          ) : null}
        </div>
      );
    case "button":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Label</span>
            <input value={block.label} onChange={(e) => onUpdate({ label: e.target.value })} className={field} />
          </div>
          <div>
            <span className={fieldLabel}>Link</span>
            <input value={block.link} onChange={(e) => onUpdate({ link: e.target.value })} placeholder="https://" className={field} />
          </div>
          <div>
            <span className={fieldLabel}>Colour</span>
            <div className="flex items-center gap-2">
              <input type="color" value={block.color} onChange={(e) => onUpdate({ color: e.target.value })} aria-label="Button colour" className="h-8 w-10 rounded-md border border-border" />
              {BUTTON_SWATCHES.map((c) => (
                <button key={c} type="button" onClick={() => onUpdate({ color: c })} style={{ background: c }} className="size-8 rounded-md border border-border" title={c} aria-label={`Use ${c}`} />
              ))}
            </div>
          </div>
          <div>
            <span className={fieldLabel}>Align</span>
            <AlignPicker value={block.align} onChange={(align) => onUpdate({ align })} />
          </div>
        </div>
      );
    case "divider":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Colour</span>
            <input type="color" value={block.color} onChange={(e) => onUpdate({ color: e.target.value })} aria-label="Divider colour" className="h-8 w-10 rounded-md border border-border" />
          </div>
          <div>
            <span className={fieldLabel}>Thickness · {block.thickness}px</span>
            <input type="range" min={1} max={6} value={block.thickness} onChange={(e) => onUpdate({ thickness: Number(e.target.value) })} className="w-full accent-primary" />
          </div>
          <div>
            <span className={fieldLabel}>Space above and below · {block.spacing}px</span>
            <input type="range" min={0} max={60} step={4} value={block.spacing} onChange={(e) => onUpdate({ spacing: Number(e.target.value) })} className="w-full accent-primary" />
          </div>
        </div>
      );
    case "spacer":
      return (
        <div>
          <span className={fieldLabel}>Height · {block.height}px</span>
          <input type="range" min={8} max={80} step={4} value={block.height} onChange={(e) => onUpdate({ height: Number(e.target.value) })} className="w-full accent-primary" />
        </div>
      );
    case "social":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Align</span>
            <AlignPicker value={block.align} onChange={(align) => onUpdate({ align })} />
          </div>
          <p className="text-xs text-muted-foreground">Links to the church's social pages, as set in Website content → Church details.</p>
        </div>
      );
    case "columns":
      return (
        <div className="space-y-3">
          <div>
            <span className={fieldLabel}>Layout</span>
            <div className="flex gap-1">
              {[2, 3].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onUpdate({ columns: Array.from({ length: n }, (_, i) => block.columns[i] ?? []) })}
                  className={segBtn(block.columns.length === n)}
                >
                  {n} columns
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Add a heading, text or button to each column in the canvas.</p>
        </div>
      );
  }
}

export function EmailBuilder({
  blocks,
  onChange,
  subject,
}: {
  blocks: EmailBlock[];
  onChange: (blocks: EmailBlock[]) => void;
  /** Shown as the email's heading in the preview, as the branded frame does when it's sent. */
  subject: string;
}) {
  const site = useSiteInfo();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [previewWidth, setPreviewWidth] = useState<"desktop" | "mobile">("desktop");
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const dragIndex = useRef<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [paletteTab, setPaletteTab] = useState<"blocks" | "saved">("blocks");
  const [saved, setSaved] = useState<SavedEmail[] | null>(null);
  const [savedError, setSavedError] = useState("");
  const [savingSection, setSavingSection] = useState(false);

  const loadSaved = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    const { data, error } = await supabase.from("email_sections").select("*").order("created_at", { ascending: false });
    if (error) {
      setSavedError(
        error.code === "42P01" || error.code === "PGRST205"
          ? "Run supabase/04-email-builder.sql to turn on saved emails."
          : error.message,
      );
    }
    setSaved((data as SavedEmail[] | null) ?? []);
  }, []);
  useEffect(() => {
    void loadSaved();
  }, [loadSaved]);

  const selected = blocks.find((b) => b.id === selectedId) ?? null;
  const update = (id: string, patch: Record<string, unknown>) =>
    onChange(blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as EmailBlock) : b)));

  const addBlock = (type: BlockType) => {
    const block = makeBlock(type);
    onChange([...blocks, block]);
    setSelectedId(block.id);
  };
  const remove = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };
  const duplicate = (id: string) => {
    const idx = blocks.findIndex((b) => b.id === id);
    if (idx === -1) return;
    const [copy] = regenerateIds([blocks[idx]!]);
    const next = [...blocks];
    next.splice(idx + 1, 0, copy!);
    onChange(next);
  };
  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved!);
    onChange(next);
  };

  const saveAsSection = async () => {
    if (!blocks.length) return;
    const name = window.prompt('Name this email so you can reuse it (e.g. "Sunday reminder"):')?.trim();
    if (!name) return;
    setSavingSection(true);
    setSavedError("");
    const { error } = await supabase.from("email_sections").insert({ name, blocks });
    setSavingSection(false);
    if (error) return setSavedError(error.message);
    await loadSaved();
  };

  const deleteSection = async (s: SavedEmail) => {
    if (!window.confirm(`Delete the saved email "${s.name}"? This can't be undone.`)) return;
    const { error } = await supabase.from("email_sections").delete().eq("id", s.id);
    if (error) setSavedError(error.message);
    else await loadSaved();
  };

  const uploadImage = async (id: string, file: File) => {
    setUploadingId(id);
    setUploadError("");
    try {
      update(id, { src: await uploadEmailImage(file) });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed — paste an image address instead.");
    } finally {
      setUploadingId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 xl:flex-row" onClick={() => setSelectedId(null)}>
      {/* Palette */}
      <div className="shrink-0 xl:w-44" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex gap-1 rounded-xl bg-secondary p-1">
          {(
            [
              ["blocks", "Blocks", Blocks],
              ["saved", "Saved", Bookmark],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              onClick={() => setPaletteTab(value)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors ${paletteTab === value ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Icon className="size-3" aria-hidden="true" /> {label}
            </button>
          ))}
        </div>
        {paletteTab === "blocks" ? (
          <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8 xl:grid-cols-2">
            {BLOCK_DEFS.map(({ type, icon: Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => addBlock(type)}
                title={`Add ${BLOCK_LABELS[type]}`}
                className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card py-2.5 transition-colors hover:border-primary"
              >
                <Icon className="size-4" aria-hidden="true" />
                <span className="text-center text-[10px] font-semibold leading-tight">{BLOCK_LABELS[type]}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => void saveAsSection()}
              disabled={savingSection || blocks.length === 0}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card py-2 text-xs font-semibold transition-colors hover:border-primary disabled:opacity-50"
            >
              <Save className="size-3" aria-hidden="true" /> {savingSection ? "Saving…" : "Save this email"}
            </button>
            {savedError ? <p className="text-[11px] text-destructive">{savedError}</p> : null}
            {saved === null && !savedError ? <p className="text-[11px] text-muted-foreground">Loading…</p> : null}
            {saved?.length === 0 && !savedError ? (
              <p className="text-[11px] text-muted-foreground">Nothing saved yet. Build an email, then save it to reuse later.</p>
            ) : null}
            {saved?.map((s) => (
              <div key={s.id} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-2 py-1.5">
                <button type="button" onClick={() => onChange([...blocks, ...regenerateIds(s.blocks)])} className="min-w-0 flex-1 text-left" title={`Insert "${s.name}"`}>
                  <p className="truncate text-[11px] font-semibold">{s.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {s.blocks.length} block{s.blocks.length === 1 ? "" : "s"}
                  </p>
                </button>
                <button type="button" onClick={() => void deleteSection(s)} className="shrink-0 p-1 text-muted-foreground hover:text-destructive" aria-label={`Delete "${s.name}"`}>
                  <Trash2 className="size-3" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="min-w-0 flex-1" onClick={(e) => e.stopPropagation()}>
        <div className="mb-2 flex items-center justify-end gap-1">
          {uploadError ? <span className="mr-auto text-[11px] text-destructive">{uploadError}</span> : null}
          {(
            [
              ["desktop", Monitor, "Desktop width"],
              ["mobile", Smartphone, "Phone width"],
            ] as const
          ).map(([w, Icon, label]) => (
            <button
              key={w}
              type="button"
              onClick={() => setPreviewWidth(w)}
              aria-label={label}
              title={label}
              className={`rounded-lg border p-1.5 transition-colors ${previewWidth === w ? "border-primary bg-primary text-primary-foreground" : "border-border text-muted-foreground hover:border-primary/40"}`}
            >
              <Icon className="size-3.5" aria-hidden="true" />
            </button>
          ))}
        </div>
        <div className="max-h-[640px] overflow-y-auto rounded-2xl p-4 sm:p-6" style={{ background: EMAIL_COLORS.cream }} data-lenis-prevent>
          <div
            className="mx-auto overflow-hidden rounded-[20px] border bg-white transition-[max-width] duration-200"
            style={{ maxWidth: previewWidth === "mobile" ? 375 : EMAIL_CONTENT_WIDTH + 64, borderColor: EMAIL_COLORS.border }}
          >
            <div className="px-8 py-6 text-center text-lg font-bold" style={{ background: EMAIL_COLORS.deep, color: "#f7f6fa", fontFamily: EMAIL_SERIF }}>
              Fountain of Life Church USA
            </div>
            <div className="px-5 py-8 sm:px-8">
              <p className="mb-4 text-[22px] font-bold leading-snug" style={{ fontFamily: EMAIL_SERIF, color: EMAIL_COLORS.text }}>
                {subject || <span className="text-muted-foreground">Your subject appears here</span>}
              </p>
              {blocks.length === 0 ? (
                <p className="py-16 text-center text-sm text-muted-foreground">Add a block from the left to start building the email.</p>
              ) : null}
              {blocks.map((block, i) => (
                <div
                  key={block.id}
                  draggable
                  onDragStart={() => (dragIndex.current = i)}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverIndex(i);
                  }}
                  onDragLeave={() => setDragOverIndex((p) => (p === i ? null : p))}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex.current !== null) reorder(dragIndex.current, i);
                    dragIndex.current = null;
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    dragIndex.current = null;
                    setDragOverIndex(null);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId(block.id);
                  }}
                  className={`group relative mb-1 cursor-pointer rounded-lg transition ${selectedId === block.id ? "ring-2 ring-primary/70" : "hover:ring-1 hover:ring-border"} ${dragOverIndex === i ? "border-t-2 border-primary" : ""}`}
                >
                  <div className="absolute -top-3 right-1.5 z-10 hidden items-center gap-0.5 rounded-lg bg-primary px-1 py-0.5 shadow-sm group-hover:flex">
                    <span className="cursor-grab px-1 text-primary-foreground/70" title="Drag to reorder">
                      <GripVertical className="size-3" aria-hidden="true" />
                    </span>
                    {(
                      [
                        [ChevronUp, "Move up", () => reorder(i, i - 1)],
                        [ChevronDown, "Move down", () => reorder(i, i + 1)],
                        [Copy, "Duplicate", () => duplicate(block.id)],
                        [Trash2, "Delete", () => remove(block.id)],
                      ] as const
                    ).map(([Icon, label, fn]) => (
                      <button
                        key={label}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fn();
                        }}
                        className="p-1 text-primary-foreground/70 hover:text-primary-foreground"
                        aria-label={label}
                        title={label}
                      >
                        <Icon className="size-3" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                  <BlockPreview
                    block={block}
                    onUpdate={(patch) => update(block.id, patch)}
                    uploading={uploadingId === block.id}
                    onUploadImage={(f) => void uploadImage(block.id, f)}
                    socialLabels={site.socials.map((s) => s.label)}
                  />
                </div>
              ))}
            </div>
            <div className="px-8 pb-8">
              <div className="mb-4 h-px" style={{ background: EMAIL_COLORS.border }} />
              <p className="text-xs leading-relaxed" style={{ color: EMAIL_COLORS.muted }}>
                {site.address}
                <br />
                {site.phone} · <span style={{ color: EMAIL_COLORS.accent }}>{site.email}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div className="shrink-0 xl:w-56" onClick={(e) => e.stopPropagation()}>
        <p className="mb-2 text-xs font-semibold text-muted-foreground">{selected ? `${BLOCK_LABELS[selected.type]} settings` : "Block settings"}</p>
        <div className="min-h-[160px] rounded-xl border border-border bg-card p-3.5">
          {selected ? (
            <BlockSettings block={selected} onUpdate={(patch) => update(selected.id, patch)} />
          ) : (
            <p className="text-xs text-muted-foreground">Click a block in the canvas to edit it here.</p>
          )}
        </div>
      </div>
    </div>
  );
}
