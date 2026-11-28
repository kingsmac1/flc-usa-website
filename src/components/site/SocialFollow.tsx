import { SITE } from "@/data/site";
import { cn } from "@/lib/utils";
import { useContent } from "@/lib/content";
import { useSiteInfo } from "@/lib/siteInfo";
import { BRANDS, BrandIcon } from "./BrandIcon";

/**
 * "Follow us on social media" call to action — one tile per network with its
 * brand mark and handle. Used on the home and contact pages.
 */
export function SocialFollow({ className }: { className?: string }) {
  const t = useContent();
  const site = useSiteInfo();
  return (
    <div
      className={cn(
        "grid gap-8 rounded-[2rem] border border-border bg-card p-7 sm:p-9 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] lg:items-center",
        className,
      )}
    >
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("social.title")}</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {t("social.body")}
        </p>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {site.socials.map((s) => (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noreferrer"
              aria-label={`Follow ${SITE.short} on ${s.label} (${s.handle})`}
              className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-4 transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span
                className="grid size-10 place-items-center rounded-full text-white transition-transform group-hover:scale-105"
                style={{ backgroundColor: BRANDS[s.brand].color }}
              >
                <BrandIcon brand={s.brand} className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{s.label}</span>
                <span className="block truncate text-xs text-muted-foreground">{s.handle}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
