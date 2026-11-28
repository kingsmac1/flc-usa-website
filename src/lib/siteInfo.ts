/**
 * Church details, social links, giving methods and lead pastors with any
 * dashboard edits applied. Components read these instead of the static
 * constants so the site stays in sync with the CMS.
 */
import { GIVING_METHODS, type GivingMethod } from "@/data/giving";
import { SITE } from "@/data/site";
import { paragraphs, useContent } from "@/lib/content";

export function useSiteInfo() {
  const t = useContent();
  return {
    ...SITE,
    address: t("site.address"),
    phone: t("site.phone"),
    email: t("site.email"),
    tagline: t("site.tagline"),
    serviceTimes: t("site.serviceTimes"),
    socials: SITE.socials.map((s) => ({
      ...s,
      href: t(`social.${s.brand}.url`),
      handle: t(`social.${s.brand}.handle`),
    })),
  };
}

/** `tel:` link for a display phone number. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

const METHOD_KEYS: Record<string, string> = {
  Zelle: "give.zelle",
  "Cash App": "give.cashapp",
  PayPal: "give.paypal",
  Cheque: "give.cheque",
};

export function useGivingMethods(): GivingMethod[] {
  const t = useContent();
  return GIVING_METHODS.map((m) => {
    const key = METHOD_KEYS[m.name];
    if (!key) return m;
    const detail = t(key);
    return {
      ...m,
      detail,
      note: t(`${key}.note`),
      // Cash App's link follows the cashtag if it's changed.
      href: m.name === "Cash App" ? `https://cash.app/${detail.startsWith("$") ? detail : `$${detail}`}` : m.href,
    };
  });
}

export type Leader = { name: string; role: string; img: string; bio: string[] };

export function useLeaders(): Leader[] {
  const t = useContent();
  return [1, 2].map((n) => ({
    name: t(`leader.${n}.name`),
    role: t(`leader.${n}.role`),
    img: t(`leader.${n}.photo`),
    bio: paragraphs(t(`leader.${n}.bio`)),
  }));
}
