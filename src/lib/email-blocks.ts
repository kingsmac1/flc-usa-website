/**
 * The email builder's data model (Dashboard → Messaging → Builder).
 * Each block is a plain object the builder edits directly; `blocksToHtml`
 * is the only place that turns blocks into the HTML that gets sent. The
 * result is dropped into the branded frame in the
 * dispatch-scheduled-campaigns edge function (navy header, subject as the
 * heading, church address in the footer), so blocks only cover the body.
 * Styles are inline because email clients ignore stylesheets.
 */

export type BlockAlign = "left" | "center" | "right";

export type HeadingBlock = { id: string; type: "heading"; text: string; level: "h1" | "h2" | "h3"; align: BlockAlign };
export type ParagraphBlock = { id: string; type: "paragraph"; html: string };
export type ImageBlock = { id: string; type: "image"; src: string; alt: string; link: string; width: number; align: BlockAlign };
export type ButtonBlock = { id: string; type: "button"; label: string; link: string; color: string; align: BlockAlign };
export type DividerBlock = { id: string; type: "divider"; color: string; thickness: number; spacing: number };
export type SpacerBlock = { id: string; type: "spacer"; height: number };
export type SocialBlock = { id: string; type: "social"; align: BlockAlign };

/** What a column may hold: simple content only, so a column never needs nested columns. */
export type NestedColumnBlock = HeadingBlock | ParagraphBlock | ButtonBlock;
export type ColumnsBlock = { id: string; type: "columns"; columns: NestedColumnBlock[][] };

export type EmailBlock =
  | HeadingBlock
  | ParagraphBlock
  | ImageBlock
  | ButtonBlock
  | DividerBlock
  | SpacerBlock
  | SocialBlock
  | ColumnsBlock;

export type BlockType = EmailBlock["type"];

export const BLOCK_LABELS: Record<BlockType, string> = {
  heading: "Heading",
  paragraph: "Text",
  image: "Image",
  button: "Button",
  divider: "Divider",
  spacer: "Spacer",
  social: "Social links",
  columns: "Columns",
};

/** Content width of the branded email frame (560px card, 32px padding each side). */
export const EMAIL_CONTENT_WIDTH = 496;

/** Same palette as the branded frame in the edge function. */
export const EMAIL_COLORS = {
  deep: "#12162a",
  navy: "#1f3a78",
  accent: "#e4b24e",
  cream: "#f7f2e8",
  border: "#e7e2d6",
  muted: "#6b6f7d",
  text: "#22242f",
};

export const EMAIL_SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "Arial, Helvetica, sans-serif";

export type SocialLink = { label: string; href: string };

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
}

export function makeBlock(type: BlockType): EmailBlock {
  const id = newId();
  switch (type) {
    case "heading":
      return { id, type, text: "Your headline here", level: "h2", align: "left" };
    case "paragraph":
      return { id, type, html: "Write your message here…" };
    case "image":
      return { id, type, src: "", alt: "", link: "", width: 100, align: "center" };
    case "button":
      return { id, type, label: "Watch live", link: "https://flcusa.org/livestream", color: EMAIL_COLORS.navy, align: "left" };
    case "divider":
      return { id, type, color: EMAIL_COLORS.border, thickness: 1, spacing: 24 };
    case "spacer":
      return { id, type, height: 24 };
    case "social":
      return { id, type, align: "center" };
    case "columns":
      return { id, type, columns: [[], []] };
  }
}

export function defaultBlocks(): EmailBlock[] {
  return [makeBlock("paragraph"), makeBlock("button")];
}

/** Fresh ids for a block tree, so inserting a saved email twice never duplicates React keys. */
export function regenerateIds(blocks: EmailBlock[]): EmailBlock[] {
  return blocks.map((b) => {
    const id = newId();
    if (b.type === "columns") {
      return { ...b, id, columns: b.columns.map((col) => regenerateIds(col) as NestedColumnBlock[]) };
    }
    return { ...b, id } as EmailBlock;
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

const HEADING_SIZE: Record<HeadingBlock["level"], string> = { h1: "28px", h2: "22px", h3: "18px" };

function blockToHtml(block: EmailBlock, socials: SocialLink[]): string {
  const c = EMAIL_COLORS;
  switch (block.type) {
    case "heading":
      return `<${block.level} style="margin:0 0 14px;font-family:${EMAIL_SERIF};font-weight:700;font-size:${HEADING_SIZE[block.level]};line-height:1.25;color:${c.text};text-align:${block.align};">${escapeHtml(block.text)}</${block.level}>`;

    case "paragraph":
      return `<div style="margin:0 0 16px;font-family:${SANS};font-size:15px;line-height:1.65;color:${c.text};">${block.html}</div>`;

    case "image": {
      if (!block.src) return "";
      const img = `<img src="${escapeHtml(block.src)}" alt="${escapeHtml(block.alt)}" width="${Math.round((EMAIL_CONTENT_WIDTH * block.width) / 100)}" style="display:block;width:${block.width}%;max-width:100%;height:auto;margin:${block.align === "center" ? "0 auto" : block.align === "right" ? "0 0 0 auto" : "0"};border:0;border-radius:12px;" />`;
      const wrapped = block.link ? `<a href="${escapeHtml(block.link)}" target="_blank" rel="noopener noreferrer">${img}</a>` : img;
      return `<div style="margin:0 0 16px;text-align:${block.align};">${wrapped}</div>`;
    }

    case "button":
      return `<div style="margin:8px 0 20px;text-align:${block.align};"><a href="${escapeHtml(block.link)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:${block.color};color:#ffffff;font-family:${SANS};font-size:14px;font-weight:700;text-decoration:none;padding:13px 26px;border-radius:999px;">${escapeHtml(block.label)}</a></div>`;

    case "divider":
      return `<hr style="margin:${block.spacing}px 0;border:none;border-top:${block.thickness}px solid ${block.color};" />`;

    case "spacer":
      return `<div style="height:${block.height}px;line-height:${block.height}px;font-size:1px;">&nbsp;</div>`;

    case "social": {
      // Text pills rather than icon images: many mail clients block images by default.
      const links = socials
        .map(
          (s) =>
            `<a href="${escapeHtml(s.href)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:4px;padding:8px 14px;border:1px solid ${c.border};border-radius:999px;color:${c.navy};font-family:${SANS};font-size:13px;font-weight:700;text-decoration:none;">${escapeHtml(s.label)}</a>`,
        )
        .join("");
      return `<div style="margin:8px 0 16px;text-align:${block.align};">${links}</div>`;
    }

    case "columns": {
      // Side by side needs a real table in email; flexbox and grid aren't reliable in mail clients.
      const n = block.columns.length || 1;
      const widthPct = (100 / n).toFixed(2);
      const cells = block.columns
        .map(
          (col, i) =>
            `<td valign="top" style="width:${widthPct}%;padding:${i === 0 ? "0" : "0 0 0 16px"};">${col.map((b) => blockToHtml(b, socials)).join("\n") || "&nbsp;"}</td>`,
        )
        .join("");
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;"><tr>${cells}</tr></table>`;
    }
  }
}

/** `socials` are the church's links (from the CMS) used by Social links blocks. */
export function blocksToHtml(blocks: EmailBlock[], socials: SocialLink[]): string {
  return blocks.map((b) => blockToHtml(b, socials)).join("\n");
}
