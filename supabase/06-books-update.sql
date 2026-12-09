-- =============================================================================
-- Books — run in the Supabase SQL editor after the covers
-- (public/uploads/book-*.jpg) are deployed. Replaces every existing book with
-- the four titles below. Safe to run again.
-- =============================================================================

delete from public.cms_books;

insert into public.cms_books (slug, title, author, price, category, description, cover_url, buy_url)
values
  (
    'new-life-in-christ',
    'New Life in Christ',
    'Chuks Akuma',
    '$8.80',
    'Discipleship',
    'A clear and simple guide to starting a spiritual journey with Jesus: what it means to be born again, the role of the Holy Spirit, how God sees you, and how to grow.',
    'https://flcusa.org/uploads/book-new-life-in-christ.jpg',
    'https://a.co/d/01Qma9zo'
  ),
  (
    'from-inspiration-to-fulfillment',
    'From Inspiration to Fulfillment',
    'Chuks Akuma',
    '$7.99',
    'Purpose',
    'Partnering with God''s vision for you, aligning with your set goals, and sticking with requisite timing.',
    'https://flcusa.org/uploads/book-from-inspiration-to-fulfillment.jpg',
    'https://a.co/d/04ntTk2f'
  ),
  (
    'awake-topical-compendium-vol-1',
    'Awake Topical Compendium Vol. 1',
    'Chuks Akuma',
    '$12.99',
    'Devotional',
    'A topical compendium from the Awake devotional series, gathering Scripture-based teaching by theme for daily study.',
    'https://flcusa.org/uploads/book-awake-topical-compendium-vol-1.jpg',
    'https://a.co/d/00xByQ6I'
  ),
  (
    'building-a-healthy-marriage',
    'Building a Healthy Marriage',
    'Chuks Akuma',
    '$6.99',
    'Family',
    'A 30-day marriage devotional for love, unity, healing, and God-centered growth.',
    'https://flcusa.org/uploads/book-building-a-healthy-marriage.jpg',
    'https://a.co/d/018hcdeW'
  );
