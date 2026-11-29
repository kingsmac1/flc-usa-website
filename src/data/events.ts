/**
 * UPCOMING EVENTS
 * ---------------
 * Real events live in the `cms_events` Supabase table, managed from the
 * in-dashboard CMS. This file fetches them on each request (via a route
 * loader) instead of bundling them at build time.
 */
import { supabase } from "@/lib/supabase";

export type ChurchEvent = {
  slug: string;
  title: string;
  type: string;
  start: string;
  end?: string;
  location: string;
  flyer: string;
  summary: string;
  details: string[];
  registration?: boolean;
};

type EventDbRow = {
  slug: string;
  title: string;
  type: string;
  start: string;
  end: string | null;
  location: string;
  flyer_url: string;
  summary: string;
  details: string[] | null;
  registration: boolean;
};

function mapEvent(row: EventDbRow): ChurchEvent {
  return {
    slug: row.slug,
    title: row.title,
    type: row.type,
    start: row.start,
    ...(row.end ? { end: row.end } : {}),
    location: row.location,
    flyer: row.flyer_url,
    summary: row.summary,
    details: row.details ?? [],
    registration: row.registration,
  };
}

export async function getEvents(): Promise<ChurchEvent[]> {
  const { data, error } = await supabase.from("cms_events").select("*").order("start");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapEvent);
}

export async function getEvent(slug: string): Promise<ChurchEvent | undefined> {
  const { data, error } = await supabase.from("cms_events").select("*").eq("slug", slug).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapEvent(data) : undefined;
}

/**
 * The instant an event is considered "over" for upcoming/past purposes —
 * its `end` time if it has one (e.g. a multi-day event stays "upcoming"
 * until its last day, not just its first), falling back to `start` for
 * single-instant events.
 */
export function eventEndsAt(event: Pick<ChurchEvent, "start" | "end">): Date {
  return new Date(event.end ?? event.start);
}

/** The church's timezone — every service time on the site is shown in it, wherever the visitor is. */
export const CHURCH_TZ = "America/Indiana/Indianapolis";

/** "Sun, December 13, 2026 at 10:00 AM EST", in church time. */
export function formatEventDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    timeZone: CHURCH_TZ,
    weekday: "short",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

/** Church-time date parts for an instant. */
function churchParts(d: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CHURCH_TZ,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    weekday: "short",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
  };
}

/** The instant that is `hour`:00 on the given church-time calendar date. */
function churchTime(year: number, month: number, day: number, hour: number) {
  const guess = Date.UTC(year, month - 1, day, hour);
  const p = churchParts(new Date(guess));
  const offset = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - guess;
  return new Date(guess - offset);
}

/** Next Sunday at the given church-time hour (the following Sunday if today is Sunday). */
function nextSundayAt(hour: number) {
  const today = churchParts(new Date());
  const daysAhead = (7 - today.weekday) % 7 || 7;
  const base = new Date(Date.UTC(today.year, today.month - 1, today.day + daysAhead));
  return churchTime(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), hour);
}

/**
 * Determines the next upcoming service/event to count down to, given the
 * full list of events (fetched by the caller's route loader).
 *
 * Looks at all future events and picks the closest one — but only up to
 * the next Sunday Service. If no event falls before the next
 * Sunday, it falls back to the normal Sunday Service at 10:00 AM.
 */
export function nextUpcomingService(events: ChurchEvent[]): { target: Date; title: string; type: string } {
  const nextServiceDate = nextSundayAt(10);
  const now = new Date();

  const upcomingEvents = events
    .filter((e) => new Date(e.start) > now)
    .sort((a, b) => new Date(a.start).valueOf() - new Date(b.start).valueOf());

  const closestEvent = upcomingEvents.find((e) => new Date(e.start) <= nextServiceDate);

  if (closestEvent) {
    return {
      target: new Date(closestEvent.start),
      title: closestEvent.title,
      type: closestEvent.type,
    };
  }

  return {
    target: nextServiceDate,
    title: "Sunday Service",
    type: "Weekly Service",
  };
}
