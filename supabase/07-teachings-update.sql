-- =============================================================================
-- Teachings — run in the Supabase SQL editor. Replaces every existing teaching
-- series with the YouTube playlists of the Fountain of Life Church USA channel
-- (one series per playlist, one teaching per video). Safe to run again.
-- Source: youtube.com/@fountainoflifechurchusa (playlists), captured Dec 2026.
-- =============================================================================

delete from public.cms_teaching_items;
delete from public.cms_teachings;

insert into public.cms_teachings (slug, title, summary, image_url)
values ('faith-and-christian-living', 'Faith and Christian Living', 'Teachings from the Faith and Christian Living playlist on our YouTube channel.', 'https://i.ytimg.com/vi/X99cigMClOg/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'Fighting the Good Fight of Faith (Continuation).', 'Apostle Chuks Akuma', '2025-11-25', '61 min', 'https://www.youtube.com/watch?v=X99cigMClOg', 0),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'FIGHTING A GOOD FIGHT OF FAITH 4 (Full Sermon)', 'Apostle Chuks Akuma', '2025-12-15', '72 min', 'https://www.youtube.com/watch?v=XyK08a1YAe4', 1),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'Fighting a Good Fight of Faith (Part 4 - Extract)', 'Apostle Chuks Akuma', '2025-12-11', '25 min', 'https://www.youtube.com/watch?v=xswHUGD8F48', 2),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'FIGHTING A GOOD FIGHT OF FAITH (DEALING WITH STRONGHOLDS)', 'Apostle Chuks Akuma', '2025-12-16', '67 min', 'https://www.youtube.com/watch?v=sHVGCLeFQtc', 3),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'Active Faith Declaration: Speaking God’s Word With Boldness', 'Apostle Chuks Akuma', '2025-11-17', '67 min', 'https://www.youtube.com/watch?v=TzpU838hOOE', 4),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'Fighting a Good Fight of Faith (Part 2)  - Apostle Chuks Akuma', 'Apostle Chuks Akuma', '2025-11-11', '62 min', 'https://www.youtube.com/watch?v=vd0BUstmtAI', 5),
  ((select id from public.cms_teachings where slug = 'faith-and-christian-living'), 'Fighting the Good Fight of Faith | Standing Firm in the Face of Adversity', 'Apostle Chuks Akuma', '2025-11-04', '70 min', 'https://www.youtube.com/watch?v=3-pjpo1zZ_c', 6);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('special-church-services-and-events', 'Special Church Services & Events', 'Teachings from the Special Church Services & Events playlist on our YouTube channel.', 'https://i.ytimg.com/vi/ixpE7eaQvXo/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'A Day of Glory | The Eternal Life | Easter Sunday Message', 'Apostle Chuks Akuma', '2026-04-06', '64 min', 'https://www.youtube.com/watch?v=ixpE7eaQvXo', 0),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Mid Year Thanksgiving Service | Giving Thanks for God''s Faithfulness', 'Apostle Chuks Akuma', '2026-06-30', '38 min', 'https://www.youtube.com/watch?v=ZvVrRbo8caA', 1),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'NEW YEAR''s EVE SERVICE - APOSTLE CHUKS AKUMA', 'Apostle Chuks Akuma', '2026-01-05', '66 min', 'https://www.youtube.com/watch?v=CjSRrmo0K_Q', 2),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Thanksgiving', 'Apostle Chuks Akuma', '2025-12-24', '48 min', 'https://www.youtube.com/watch?v=ERbpcP5akiM', 3),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Loose Him and Let Him Go | A Healing and Miracle Service', 'Apostle Chuks Akuma', '2026-06-15', '64 min', 'https://www.youtube.com/watch?v=0BYmJdT2E80', 4),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Healing and Miracle Service | The Anointing', 'Apostle Chuks Akuma', '2026-03-03', '71 min', 'https://www.youtube.com/watch?v=4zUqFiB2x7w', 5),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Healing and Miracle Service | Experience God’s Power and Presence | Fountain of Life Church USA', 'Apostle Chuks Akuma', '2025-10-28', '62 min', 'https://www.youtube.com/watch?v=tbGWdPdEpB4', 6),
  ((select id from public.cms_teachings where slug = 'special-church-services-and-events'), 'Lessons from Deborah | Mother’s Day Message by Evang. Josephine Akuma and Sister Blessing Azubuike', 'Evangelist Josephine Akuma', '2026-05-11', '52 min', 'https://www.youtube.com/watch?v=9CXLRKA03u0', 7);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('the-word-of-god', 'The Word of God | FLCUSA Sermon Series', 'Teachings from the The Word of God | FLCUSA Sermon Series playlist on our YouTube channel.', 'https://i.ytimg.com/vi/dTHNkKbWjS0/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'the-word-of-god'), 'Searching the Scriptures | Discovering Life, Truth, and Identity in God’s Word', 'Apostle Chuks Akuma', '2026-05-19', '36 min', 'https://www.youtube.com/watch?v=dTHNkKbWjS0', 0),
  ((select id from public.cms_teachings where slug = 'the-word-of-god'), 'Shining Light | Walking in the Light of God''s Word', 'Apostle Chuks Akuma', '2026-07-21', '33 min', 'https://www.youtube.com/watch?v=OGeGluknKQY', 1),
  ((select id from public.cms_teachings where slug = 'the-word-of-god'), 'How to Pray Effectively | Praying the Word with Faith and Confidence', 'Apostle Chuks Akuma', '2026-04-20', '69 min', 'https://www.youtube.com/watch?v=-uP3Xu-jA18', 2),
  ((select id from public.cms_teachings where slug = 'the-word-of-god'), 'THE COVENANTS | Understanding the Old and New Covenant | Apostle Chuks Akuma', 'Apostle Chuks Akuma', '2026-08-17', '57 min', 'https://www.youtube.com/watch?v=s041uRJiBrc', 3),
  ((select id from public.cms_teachings where slug = 'the-word-of-god'), 'Let Peace Lead | Making Decisions Through God''s Word', 'Apostle Chuks Akuma', '2026-08-11', '32 min', 'https://www.youtube.com/watch?v=JgsZ0J7eUlM', 4);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('healing-miracles-and-the-power-of-god', 'Healing, Miracles, & the Power of God', 'Teachings from the Healing, Miracles, & the Power of God playlist on our YouTube channel.', 'https://i.ytimg.com/vi/4zUqFiB2x7w/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'healing-miracles-and-the-power-of-god'), 'Healing and Miracle Service | The Anointing', 'Apostle Chuks Akuma', '2026-03-03', '71 min', 'https://www.youtube.com/watch?v=4zUqFiB2x7w', 0),
  ((select id from public.cms_teachings where slug = 'healing-miracles-and-the-power-of-god'), 'Loose Him and Let Him Go | A Healing and Miracle Service', 'Apostle Chuks Akuma', '2026-06-15', '64 min', 'https://www.youtube.com/watch?v=0BYmJdT2E80', 1);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('soul-winning-and-evangelism', 'Soul Winning & Evangelism', 'Teachings from the Soul Winning & Evangelism playlist on our YouTube channel.', 'https://i.ytimg.com/vi/B4rOmE0flA0/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'soul-winning-and-evangelism'), 'Stepping Out for Soul Winning | Answering the Call to Reach Lives for Christ', 'Apostle Chuks Akuma', '2026-05-26', '18 min', 'https://www.youtube.com/watch?v=B4rOmE0flA0', 0),
  ((select id from public.cms_teachings where slug = 'soul-winning-and-evangelism'), 'Soul Winning | The Heart of the Great Commission', 'Apostle Chuks Akuma', '2026-08-24', '35 min', 'https://www.youtube.com/watch?v=gde3-S40ISA', 1);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('purpose-calling-and-fulfillment', 'Purpose, Calling & Fulfillment', 'Teachings from the Purpose, Calling & Fulfillment playlist on our YouTube channel.', 'https://i.ytimg.com/vi/kKzqvRWc6Gk/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'POSITIONING YOURSELF FOR FULFILLMENT: Apostle Chuks Akuma', 'Apostle Chuks Akuma', '2026-01-12', '61 min', 'https://www.youtube.com/watch?v=kKzqvRWc6Gk', 0),
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'Positioning Yourself for Fulfillment Part 2 | Embracing the Word of God', 'Apostle Chuks Akuma', '2026-01-20', '59 min', 'https://www.youtube.com/watch?v=0aOg7hm2MJ8', 1),
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'What Is Your Purpose? | Walking in God''s Calling', 'Apostle Chuks Akuma', '2026-07-13', '50 min', 'https://www.youtube.com/watch?v=NeHX9Z6K-pM', 2),
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'Obedient to Your Heavenly Mandate | Discovering Your Purpose and Responsibility | Evang. Josephine', 'Evangelist Josephine Akuma', '2026-02-24', '47 min', 'https://www.youtube.com/watch?v=N3mQwoI-Fu4', 3),
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'Goal Setting With Clarity for Direction and Results', 'Apostle Chuks Akuma', '2025-12-30', '57 min', 'https://www.youtube.com/watch?v=MGWcCaPpqpI', 4),
  ((select id from public.cms_teachings where slug = 'purpose-calling-and-fulfillment'), 'Goal Setting Part 2 | Aligning Vision, Discipline, and Purpose for the New Year', 'Apostle Chuks Akuma', '2026-01-09', '57 min', 'https://www.youtube.com/watch?v=_X3bVELXI2k', 5);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('kingdom-life', 'Kingdom Life | FLCUSA Sermon Series', 'Teachings from the Kingdom Life | FLCUSA Sermon Series playlist on our YouTube channel.', 'https://i.ytimg.com/vi/w3H4W6Xf65Y/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'Kingdom Leadership | Leading with the Heart of Christ', 'Apostle Chuks Akuma', '2026-07-27', '52 min', 'https://www.youtube.com/watch?v=w3H4W6Xf65Y', 0),
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'Kingdom Service | Serving God with Faithfulness and Dedication', 'Apostle Chuks Akuma', '2026-08-03', '48 min', 'https://www.youtube.com/watch?v=AH7NeeqXQTI', 1),
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'Searching the Scriptures | Discovering Life, Truth, and Identity in God’s Word', 'Apostle Chuks Akuma', '2026-05-19', '36 min', 'https://www.youtube.com/watch?v=dTHNkKbWjS0', 2),
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'Shining Light | Walking in the Light of God''s Word', 'Apostle Chuks Akuma', '2026-07-21', '33 min', 'https://www.youtube.com/watch?v=OGeGluknKQY', 3),
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'THE COVENANTS | Understanding the Old and New Covenant | Apostle Chuks Akuma', 'Apostle Chuks Akuma', '2026-08-17', '57 min', 'https://www.youtube.com/watch?v=s041uRJiBrc', 4),
  ((select id from public.cms_teachings where slug = 'kingdom-life'), 'The Secret Place | Dwelling Under the Shadow of the Almighty', 'Apostle Chuks Akuma', '2026-03-23', '68 min', 'https://www.youtube.com/watch?v=WFIeeW6cRJk', 5);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('spiritual-formation', 'Spiritual Formation | FLCUSA Sermon Series', 'Teachings from the Spiritual Formation | FLCUSA Sermon Series playlist on our YouTube channel.', 'https://i.ytimg.com/vi/LTzozvk7yHk/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'spiritual-formation'), 'Spiritual Formation | Shaped For God''s Glory', 'Apostle Chuks Akuma', '2026-06-02', '53 min', 'https://www.youtube.com/watch?v=LTzozvk7yHk', 0),
  ((select id from public.cms_teachings where slug = 'spiritual-formation'), 'Inward Formation | The Work God Does Within', 'Apostle Chuks Akuma', '2026-06-10', '53 min', 'https://www.youtube.com/watch?v=k2jeJ9Hm7Qs', 1),
  ((select id from public.cms_teachings where slug = 'spiritual-formation'), 'Outward Formation | Living Out What God Has Built Within', 'Apostle Chuks Akuma', '2026-06-22', '63 min', 'https://www.youtube.com/watch?v=zfKmrqGZLBE', 2),
  ((select id from public.cms_teachings where slug = 'spiritual-formation'), 'Onward Formation | Growing Forward in Christ', 'Apostle Chuks Akuma', '2026-07-07', '52 min', 'https://www.youtube.com/watch?v=grUpTiIChbQ', 3);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('the-holy-spirit', 'The Holy Spirit | FLCUSA Sermon Series', 'Teachings from the The Holy Spirit | FLCUSA Sermon Series playlist on our YouTube channel.', 'https://i.ytimg.com/vi/ssdYH7NcEoA/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'the-holy-spirit'), 'The Fellowship of the Holy Spirit | Walking Daily with the Spirit of God', 'Apostle Chuks Akuma', '2026-03-16', '68 min', 'https://www.youtube.com/watch?v=ssdYH7NcEoA', 0),
  ((select id from public.cms_teachings where slug = 'the-holy-spirit'), 'Praying in Tongues | The Power of Praying in the Spirit', 'Apostle Chuks Akuma', '2026-05-06', '46 min', 'https://www.youtube.com/watch?v=6fgRBoZoT0I', 1),
  ((select id from public.cms_teachings where slug = 'the-holy-spirit'), 'Praying in the Spirit | Understanding Spiritual Prayer and Power', 'Apostle Chuks Akuma', '2026-04-27', '62 min', 'https://www.youtube.com/watch?v=HnZkrlLcFpk', 2),
  ((select id from public.cms_teachings where slug = 'the-holy-spirit'), 'The Impact of the Holy Spirit on the Human Body | Understanding His Work in Us', 'Apostle Chuks Akuma', '2026-09-01', '82 min', 'https://www.youtube.com/watch?v=qjnIP0pea0o', 3);

insert into public.cms_teachings (slug, title, summary, image_url)
values ('prayer', 'Prayer | FLCUSA Sermon Series', 'Teachings from the Prayer | FLCUSA Sermon Series playlist on our YouTube channel.', 'https://i.ytimg.com/vi/HnZkrlLcFpk/hqdefault.jpg');

insert into public.cms_teaching_items (series_id, title, speaker, date, duration, youtube, sort_order)
values
  ((select id from public.cms_teachings where slug = 'prayer'), 'Praying in the Spirit | Understanding Spiritual Prayer and Power', 'Apostle Chuks Akuma', '2026-04-27', '62 min', 'https://www.youtube.com/watch?v=HnZkrlLcFpk', 0),
  ((select id from public.cms_teachings where slug = 'prayer'), 'Prayer (Continuation) | Understanding Why Prayers Are Not Answered Sometimes', 'Apostle Chuks Akuma', '2026-04-13', '79 min', 'https://www.youtube.com/watch?v=iEh8oqnn3Jo', 1),
  ((select id from public.cms_teachings where slug = 'prayer'), 'PRAYER (Part 3): Dwelling in the Secret Place and the Power of Continual Prayer', 'Apostle Chuks Akuma', '2026-02-09', '54 min', 'https://www.youtube.com/watch?v=d3gVFRwSD3w', 2),
  ((select id from public.cms_teachings where slug = 'prayer'), 'PRAYER (Part 4): Honouring God with a Passionate Heart | Evangelist Josephine Akuma', 'Evangelist Josephine Akuma', '2026-02-16', '51 min', 'https://www.youtube.com/watch?v=z2hI8lmN8_4', 3),
  ((select id from public.cms_teachings where slug = 'prayer'), 'Types of Prayers Every Believer Must Know | Understanding the Dimensions of Prayer', 'Apostle Chuks Akuma', '2026-03-31', '75 min', 'https://www.youtube.com/watch?v=iVqFnTW3iK8', 4),
  ((select id from public.cms_teachings where slug = 'prayer'), 'The Effects of Not Praying Frequently | Why Every Believer Must Remain Prayerful', 'Apostle Chuks Akuma', '2026-03-10', '48 min', 'https://www.youtube.com/watch?v=Y-bbqQN5SPU', 5),
  ((select id from public.cms_teachings where slug = 'prayer'), 'The Secret Place | Dwelling Under the Shadow of the Almighty', 'Apostle Chuks Akuma', '2026-03-23', '68 min', 'https://www.youtube.com/watch?v=WFIeeW6cRJk', 6);
