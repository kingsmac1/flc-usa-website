-- =============================================================================
-- December 2026 programs — run in the Supabase SQL editor after the flyers
-- (public/uploads/*-dec-2026.jpg) are deployed. Safe to run again: it
-- updates the same three programs instead of adding duplicates.
-- Times are stored in UTC; Indianapolis is UTC-5 in December (10:00 AM = 15:00).
-- =============================================================================

insert into public.cms_events (slug, title, type, start, "end", location, flyer_url, summary, details, registration)
values
  (
    'end-of-year-thanksgiving-service-dec-2026',
    'End of the Year Thanksgiving Service',
    'Other',
    '2026-12-13T15:00:00+00:00',
    null,
    '2415 Directors Row, Indianapolis, IN 46241 (Suite H)',
    'https://flcusa.org/uploads/end-of-year-thanksgiving-service-dec-2026.jpg',
    'Come and give thanks to God for all He has done this year.',
    array['Sunday, December 13, 2026', '10:00 AM prompt'],
    true
  ),
  (
    'christmas-service-love-feast-dec-2026',
    'Christmas Service and Love Feast',
    'Other',
    '2026-12-20T15:00:00+00:00',
    null,
    '2415 Directors Row, Indianapolis, IN 46241 (Suite H)',
    'https://flcusa.org/uploads/christmas-service-love-feast-dec-2026.jpg',
    'Celebrate the birth of Christ with us, followed by a love feast.',
    array['Sunday, December 20, 2026', '10:00 AM'],
    true
  ),
  (
    'end-of-year-fasting-prayers-dec-2026',
    'End of the Year Fasting & Prayers',
    'Prayer',
    '2026-12-29T05:00:00+00:00',
    '2027-01-01T04:59:00+00:00',
    '2415 Directors Row, Indianapolis, IN 46241 (Suite H)',
    'https://flcusa.org/uploads/end-of-year-fasting-prayers-dec-2026.jpg',
    'Three days of fasting and prayers to close out the year.',
    array['Tuesday, December 29 – Thursday, December 31, 2026'],
    true
  )
on conflict (slug) do update set
  title = excluded.title,
  type = excluded.type,
  start = excluded.start,
  "end" = excluded."end",
  location = excluded.location,
  flyer_url = excluded.flyer_url,
  summary = excluded.summary,
  details = excluded.details,
  registration = excluded.registration,
  updated_at = now();
