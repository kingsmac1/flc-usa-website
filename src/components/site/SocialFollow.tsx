import { FacebookLogo, InstagramLogo, TiktokLogo, XLogo, YoutubeLogo, type Icon } from "@phosphor-icons/react";
import { SITE } from "@/data/site";
import { cn } from "@/lib/utils";
import { useContent } from "@/lib/content";
import { useSiteInfo } from "@/lib/siteInfo";
import { BRANDS, type BrandKey } from "./BrandIcon";

const SOCIAL_ICONS: Partial<Record<BrandKey, Icon>> = {
  youtube: YoutubeLogo,
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  tiktok: TiktokLogo,
  x: XLogo,
};

/**
 * "Follow us on social media" call to action — one tile per network with its
 * logo (Phosphor icons) and handle. Used on the home and contact pages.
 */
export function SocialFollow({ className }: { className?: string }) {
  const t = useContent();
  const site = useSiteInfo();
  return (
    <div className={cn("rounded-[2rem] border border-border bg-card p-6 sm:p-9", className)}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">{t("social.title")}</h2>
        <p className="max-w-md text-sm text-muted-foreground sm:text-right">{t("social.body")}</p>
      </div>
      <ul className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {site.socials.map((s) => {
          const SocialIcon = SOCIAL_ICONS[s.brand];
          return (
            <li key={s.label} className="min-w-0">
              <a
                href={s.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`Follow ${SITE.short} on ${s.label} (${s.handle})`}
                className="group flex h-full min-w-0 flex-col gap-4 rounded-2xl border border-border bg-secondary/60 p-4 transition-colors hover:border-primary/40 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-5"
              >
                <span
                  className="grid size-11 place-items-center rounded-full text-white transition-transform duration-200 group-hover:scale-105"
                  style={{ backgroundColor: BRANDS[s.brand].color }}
                >
                  {SocialIcon ? <SocialIcon weight="fill" className="size-6" aria-hidden="true" /> : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold">{s.label}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-muted-foreground [overflow-wrap:anywhere]">{s.handle}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
