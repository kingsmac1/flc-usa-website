/**
 * GIVING DETAILS
 * Edit the handles/addresses below — the Give page reads everything from here.
 * Giving categories (the form's "Give towards" list) are edited from the
 * dashboard; DEFAULT_GIVING_CATEGORIES is only the fallback.
 */
import type { BrandKey } from "@/components/site/BrandIcon";

export const GIVING_OPTIONS = [
  { title: "Tithes", body: "Honour God with the first tenth of your increase." },
  { title: "Offerings", body: "Freewill offerings that keep the work of the house going." },
  { title: "Partnership", body: "Partner with specific church projects and programs." },
  { title: "Online Offerings", body: "Give easily through our secure online platform." },
] as const;

export type GivingMethod = {
  name: string;
  /** Brand mark shown on the card; cheques use a plain icon instead. */
  brand?: BrandKey;
  /** What the giver sends to — copied to the clipboard by the card's button. */
  detail: string;
  note: string;
  /** Opens the provider directly, where it has a public link. */
  href?: string | undefined;
};

export const GIVING_METHODS: GivingMethod[] = [
  { name: "Zelle", brand: "zelle", detail: "flcusa.info@gmail.com", note: "Send from your bank app to this email." },
  { name: "Cash App", brand: "cashapp", detail: "$FLCUSA", note: "Search the cashtag in Cash App.", href: "https://cash.app/$FLCUSA" },
  { name: "PayPal", brand: "paypal", detail: "flcusa.info@gmail.com", note: "Send as Friends & Family where possible." },
  { name: "Cheque", detail: "Fountain of Life Church USA Inc.", note: "Make cheques payable to this name. Drop in the offering box or mail to the church." },
];

export const DEFAULT_GIVING_CATEGORIES = [
  "Tithe",
  "Offering",
  "Seed of Faith",
  "Partnership",
  "Awake Daily Devotional",
  "Mission & Outreaches",
  "Projects",
  "Others",
];

export const GIVING_NOTE =
  "Card payments go through our secure card processor — choose any category in the form to give with a credit or debit card. For more information, email info@flcusa.org. God bless you!";
