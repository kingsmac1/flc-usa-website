import { useState } from "react";
import { Check, Copy, ExternalLink, Landmark } from "lucide-react";
import type { GivingMethod } from "@/data/giving";
import { useGivingMethods } from "@/lib/siteInfo";
import { cn } from "@/lib/utils";
import { BRANDS, BrandIcon } from "./BrandIcon";

/**
 * "Other ways to give" — Zelle, Cash App, PayPal and cheque, each with its
 * brand mark and a one-tap copy of the handle. Sits beside the giving form
 * on desktop and directly under it on mobile.
 */
export function GivingMethods({ compact = false, className }: { compact?: boolean; className?: string }) {
  const methods = useGivingMethods();
  return (
    <section
      aria-labelledby="giving-methods-title"
      className={cn("rounded-3xl bg-deep text-deep-foreground", compact ? "p-6" : "p-7", className)}
    >
      <h2 id="giving-methods-title" className="font-display text-xl font-bold">
        Other ways to give
      </h2>
      <p className="mt-1 text-sm text-deep-foreground/70">
        Prefer your own app? Send your offering to any of these.
      </p>
      <ul className={cn("grid gap-3", compact ? "mt-4" : "mt-6")}>
        {methods.map((m) => (
          <MethodRow key={m.name} method={m} compact={compact} />
        ))}
      </ul>
    </section>
  );
}

function MethodRow({ method, compact }: { method: GivingMethod; compact: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(method.detail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — the detail is still visible to copy by hand */
    }
  }

  return (
    <li className="flex items-start gap-4 rounded-2xl bg-deep-foreground/[0.06] p-4 ring-1 ring-deep-foreground/10">
      <span
        className={cn(
          "grid shrink-0 place-items-center rounded-2xl bg-white shadow-sm",
          compact ? "size-11" : "size-14",
        )}
      >
        {method.brand ? (
          <BrandIcon
            brand={method.brand}
            className={compact ? "size-6" : "size-8"}
            // Brand colour on a white tile keeps every mark recognisable on navy.
            style={{ color: BRANDS[method.brand].color }}
          />
        ) : (
          <Landmark className={cn("text-primary", compact ? "size-5" : "size-7")} aria-hidden="true" />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-deep-foreground/75">{method.name}</p>
        <p className={cn("font-display font-bold break-words", compact ? "text-base" : "text-lg")}>{method.detail}</p>
        {!compact ? <p className="mt-1 text-xs text-deep-foreground/65">{method.note}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copy()}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-3.5 text-xs font-semibold text-accent-foreground transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label={`Copy ${method.name} details: ${method.detail}`}
          >
            {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
            {copied ? "Copied" : "Copy"}
          </button>
          {method.href ? (
            <a
              href={method.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-deep-foreground/25 px-3.5 text-xs font-semibold transition hover:bg-deep-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Open {method.name}
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
        <span aria-live="polite" className="sr-only">
          {copied ? `${method.name} details copied` : ""}
        </span>
      </div>
    </li>
  );
}
