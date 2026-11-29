/**
 * MINISTRY UNITS & CELLS
 * The units are what people can ask to join on the Ministries page and tick
 * on the membership form. Values are stored in Supabase, so only change a
 * `value` if you're happy for older records to lose their label.
 */
export const MINISTRY_UNITS = [
  { value: "ushers", label: "Ushering" },
  { value: "worship", label: "Worship Team" },
  { value: "media", label: "Media" },
  { value: "children", label: "Children's Church Teacher" },
  { value: "outreach", label: "Outreach Team" },
  { value: "counselling", label: "Counselling Team" },
  { value: "venue", label: "Venue Management" },
  { value: "hospitality", label: "Hospitality" },
  { value: "sanitation", label: "Sanitation Team" },
  { value: "protocol", label: "Protocol" },
  { value: "youth_teacher", label: "Youth Church Teacher" },
  { value: "editorial", label: "Editorial Team" },
  { value: "other", label: "Others (specify)" },
] as const;

/** Labels for values used before the unit list changed, so old records still read well. */
export const LEGACY_MINISTRY_LABELS: Record<string, string> = {
  choir: "Choir / Worship",
  youth: "Youth",
  prayer_team: "Prayer Team",
  none_yet: "None yet — exploring",
};

export function ministryLabel(value: string) {
  return MINISTRY_UNITS.find((u) => u.value === value)?.label ?? LEGACY_MINISTRY_LABELS[value] ?? value;
}

export const CELLS = [
  { value: "she_awake", label: "She Awakes", group: "Women", body: "Women growing together in the Word, prayer and sisterhood." },
  { value: "men", label: "Men's Cell", group: "Men", body: "Men building strong faith, strong homes and accountability." },
  { value: "youth_teens", label: "Youth & Teens", group: "Ages 13–25", body: "Young people discovering purpose and friendship in Christ." },
  { value: "other", label: "Another cell", group: "Tell us more", body: "Looking for something else, or a cell near you? Let us know." },
] as const;
