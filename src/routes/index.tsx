import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CalendarDays, Library, MapPin, Play, Radio, ShoppingBag, Sunrise } from "lucide-react";
import { EventCountdown, ServiceCountdownCard } from "@/components/site/EventCountdown";
import { Card, Eyebrow, PillLink, Section, SectionHeading } from "@/components/site/ui";
import { SITE } from "@/data/site";
import { Accented, lines, paragraphs, useContent } from "@/lib/content";
import { useLeaders, useSiteInfo } from "@/lib/siteInfo";
import { SocialFollow } from "@/components/site/SocialFollow";
import { CtaBand } from "@/components/site/CtaBand";
import { Parallax, Reveal, HeroReveal } from "@/components/site/motion";
import { getEvents, formatEventDate, nextUpcomingService, eventEndsAt } from "@/data/events";

const title = "Fountain of Life Church USA | Faith, Worship & Purpose";
const description =
  "A place of faith, worship and purpose in Indianapolis. Join Fountain of Life Church USA in person or online for services, devotionals and teachings.";

export const Route = createFileRoute("/")({
  loader: async () => ({ events: await getEvents() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Church",
          name: SITE.name,
          url: SITE.domain,
          telephone: SITE.phone,
          email: SITE.email,
          address: {
            "@type": "PostalAddress",
            streetAddress: "2415 Directors Row, Suite H",
            addressLocality: "Indianapolis",
            addressRegion: "IN",
            postalCode: "46241",
            addressCountry: "US",
          },
        }),
      },
    ],
  }),
  component: HomePage,
});

/** The four "What we offer" cards; their titles and text come from the CMS (home.offer.N.*). */
const offerings = [
  { n: 1, icon: Radio, to: "/livestream" as const, tone: "light" as const },
  { n: 2, icon: Sunrise, to: "/devotional" as const, tone: "accent" as const },
  { n: 3, icon: Library, to: "/teachings" as const, tone: "deep" as const },
  { n: 4, icon: ShoppingBag, to: "/books" as const, tone: "light" as const },
];

function HomePage() {
  const { events } = Route.useLoaderData();
  const nextService = nextUpcomingService(events);
  const t = useContent();
  const site = useSiteInfo();
  const leaders = useLeaders();
  return (
    <>
      <section className="sticky top-0 z-0 flex h-[100dvh] min-h-[640px] items-center overflow-hidden bg-deep text-deep-foreground">
        <Parallax strength={40} className="absolute inset-0 -z-10">
          <img
            src={t("home.hero.image")}
            alt="Worshippers with hands raised during a church service"
            className="size-full object-cover opacity-15"
          />
        </Parallax>
        <div className="container-flc grid w-full gap-10 lg:grid-cols-[1.15fr_1fr] lg:items-center">
          <div>
            <HeroReveal
              eyebrow={<Eyebrow tone="light">{site.serviceTimes}</Eyebrow>}
              heading={
                <h1 className="font-display text-4xl leading-[1.05] font-black sm:text-6xl">
                  <Accented text={t("home.hero.title")} />
                </h1>
              }
              body={
                <>
                  <p className="mt-5 max-w-xl text-base text-deep-foreground/80">
                    {t("home.hero.intro")}
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <PillLink to="/contact" variant="accent">
                      {t("home.hero.primary")}
                    </PillLink>
                    <Link
                      to="/livestream"
                      className="inline-flex items-center gap-3 text-sm font-semibold text-deep-foreground hover:text-accent"
                    >
                      <span className="grid size-11 place-items-center rounded-full border border-deep-foreground/30">
                        <Play className="size-4" aria-hidden="true" />
                      </span>
                      {t("home.hero.secondary")}
                    </Link>
                  </div>
                </>
              }
            />
          </div>

          <div className="lg:justify-self-end lg:w-full lg:max-w-sm">
            <ServiceCountdownCard target={nextService.target} title={nextService.title} />
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center">
          <div
            aria-hidden="true"
            className="h-10 w-6 rounded-full border border-deep-foreground/30 p-1"
          >
            <div className="size-2 animate-bounce rounded-full bg-deep-foreground/60" />
          </div>
        </div>
      </section>

      <Section tone="cream" className="relative z-10 rounded-t-[2.5rem] sm:rounded-t-[3rem]">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <Reveal>
            <Parallax strength={30}>
              <img
                src={t("home.welcome.image")}
                alt={`${t("home.welcome.signature")}, ${t("home.welcome.role")}`}
                className="mx-auto aspect-[4/5] w-full max-w-md rounded-[2rem] object-cover object-top md:max-w-[62%] lg:max-w-none"
              />
            </Parallax>
          </Reveal>
          <Reveal delay={0.1}>
          <div>
            <Eyebrow>{t("home.welcome.eyebrow")}</Eyebrow>
            <h2 className="mt-5 font-display text-3xl font-black leading-tight sm:text-4xl">
              {t("home.welcome.title")}
            </h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-muted-foreground">
              {paragraphs(t("home.welcome.body")).map((p) => (
                <p key={p.slice(0, 32)}>{p}</p>
              ))}
            </div>
            <p className="mt-6 font-display text-lg font-bold">{t("home.welcome.signature")}</p>
            <p className="text-sm text-muted-foreground">{t("home.welcome.role")}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <PillLink to="/about">Meet our pastors</PillLink>
              <PillLink to="/contact" variant="outline">
                Plan a Visit
              </PillLink>
            </div>
          </div>
          </Reveal>
        </div>
      </Section>

      <Section tone="white">
        <Reveal>
          <SectionHeading
            eyebrow={t("home.offer.eyebrow")}
            title={t("home.offer.title")}
            intro={t("home.offer.intro")}
          />
        </Reveal>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {offerings.map((o, i) => {
            const Icon = o.icon;
            return (
              <Reveal key={o.n} delay={i * 0.08}>
                <li>
                  <div
                    className={[
                      "flex h-full flex-col rounded-3xl p-6",
                      o.tone === "light" && "border border-border bg-card",
                      o.tone === "accent" && "bg-accent text-accent-foreground",
                      o.tone === "deep" && "bg-deep text-deep-foreground",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                  >
                    <Icon className="size-8" aria-hidden="true" />
                    <h3 className="mt-6 font-display text-lg font-bold">{t(`home.offer.${o.n}.title`)}</h3>
                    <p className="mt-2 text-sm opacity-80">{t(`home.offer.${o.n}.body`)}</p>
                    <Link
                      to={o.to}
                      className="mt-6 inline-flex min-h-11 w-fit items-center gap-2 rounded-full border border-current/30 px-4 text-sm font-semibold"
                    >
                      Learn more <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </li>
              </Reveal>
            );
          })}
        </ul>
      </Section>

      <Section tone="cream">
        <Reveal>
          <SectionHeading
            eyebrow={t("home.programs.eyebrow")}
            title={t("home.programs.title")}
            intro={t("home.programs.intro")}
          />
        </Reveal>
        {(() => {
          const now = Date.now();
          const upcoming = [...events]
            .filter((e) => eventEndsAt(e).valueOf() >= now)
            .sort((a, b) => (a.start < b.start ? -1 : 1))
            .slice(0, 2);
          const hasPast = events.some((e) => eventEndsAt(e).valueOf() < now);

          if (upcoming.length === 0) {
            return (
              <div className="mt-10 rounded-3xl border border-border bg-card p-10 text-center">
                <p className="text-sm text-muted-foreground">
                  There are no upcoming programs on the calendar right now — check back soon, or take a
                  look at what we've hosted before.
                </p>
                {hasPast && (
                  <Link
                    to="/programs"
                    hash="past-programs"
                    className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4"
                  >
                    View past programs
                  </Link>
                )}
              </div>
            );
          }

          return (
            <ul className="mt-10 grid gap-6 md:grid-cols-2">
              {upcoming.map((event, i) => (
                <Reveal key={event.slug} delay={i * 0.08}>
                  <li className="overflow-hidden rounded-3xl border border-border bg-card">
                    <Link to="/programs/$slug" params={{ slug: event.slug }} className="block">
                      <img
                        src={event.flyer}
                        alt={`${event.title} flyer`}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="p-6">
                        <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                          {event.type}
                        </span>
                        <h2 className="mt-3 font-display text-xl font-bold">{event.title}</h2>
                        <p className="mt-2 inline-flex items-center gap-2 text-sm text-muted-foreground">
                          <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                          {formatEventDate(event.start)}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="size-4 text-primary" aria-hidden="true" />
                          {event.location}
                        </p>
                        <p className="mt-3 text-sm text-muted-foreground">{event.summary}</p>
                        <span className="mt-4 inline-block text-sm font-semibold text-primary underline underline-offset-4">
                          View program
                        </span>
                      </div>
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ul>
          );
        })()}
        <Reveal delay={0.15}>
          <div className="mt-8 text-center">
            <PillLink to="/programs" variant="outline">
              View all programs
            </PillLink>
          </div>
        </Reveal>
      </Section>

      <EventCountdown {...nextService} />

      <Section tone="white">
        <Reveal>
          <SectionHeading
            eyebrow={t("home.pastors.eyebrow")}
            title={t("home.pastors.title")}
            intro={t("home.pastors.intro")}
          />
        </Reveal>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {leaders.map((l, i) => (
            <Reveal key={l.name} delay={i * 0.1}>
              <Card className="flex flex-col gap-6 sm:flex-row">
                <img
                  src={l.img}
                  alt={`${l.name}, ${l.role} of Fountain of Life Church USA`}
                  loading="lazy"
                  className="size-80 shrink-0 rounded-3xl object-cover object-top sm:size-64 lg:size-48"
                />
                <div>
                  <p className="text-base leading-relaxed">{l.bio[0]}</p>
                  <p className="mt-4 font-display font-bold">{l.name}</p>
                  <p className="text-sm text-muted-foreground">{l.role}</p>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>

      <section className="bg-accent py-14 text-accent-foreground">
        <div className="container-flc grid gap-6 md:grid-cols-[1.4fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-3xl font-black sm:text-4xl">
              {t("home.sunday.title")}
            </h2>
            <p className="mt-2 max-w-xl text-sm">
              {t("home.sunday.body")} {site.address}, {t("home.sunday.body2")}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <PillLink to="/contact" variant="primary">
              Plan a Visit
            </PillLink>
            <PillLink to="/give" variant="outline">
              Give Now
            </PillLink>
          </div>
        </div>
      </section>

      <Section tone="cream">
        <div className="grid gap-6 rounded-[2rem] border border-border bg-card p-8 md:grid-cols-2 md:items-center">
          <div>
            <Eyebrow>{t("home.devo.eyebrow")}</Eyebrow>
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{t("home.devo.title")}</h2>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {lines(t("home.devo.points")).map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <PillLink to="/devotional" className="mt-6">
              <BookOpen className="size-4" aria-hidden="true" /> {t("home.devo.button")}
            </PillLink>
          </div>
          <img
            src={t("home.devo.image")}
            alt="An open Bible on a wooden table"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-3xl object-cover"
          />
        </div>
      </Section>

      <Section tone="white">
        <Reveal>
          <SocialFollow />
        </Reveal>
      </Section>

      <CtaBand items={["salvation", "prayer"]} tone="cream" />
    </>
  );
}
