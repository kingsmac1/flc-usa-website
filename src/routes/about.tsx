import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, CalendarDays, HandHeart, MessageCircle, Phone, Repeat, Sparkles } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PillLink, Section } from "@/components/site/ui";
import { HeroReveal, Reveal } from "@/components/site/motion";
import { lines, paragraphs, useContent } from "@/lib/content";
import { telHref, useLeaders, useSiteInfo } from "@/lib/siteInfo";

const title = "About Us | Fountain of Life Church USA";
const description =
  "Our vision, mission, statement of faith, ministries and weekly services at Fountain of Life Church USA in Indianapolis, Indiana.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      { property: "og:url", content: "/about" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: AboutPage,
});

const BELIEF_COUNT = 12;

/** "Sunday service — Every Sunday, 10:00 a.m.–noon" → name + detail. */
function splitEntry(line: string) {
  const i = line.indexOf(" — ");
  return i === -1 ? { name: line, detail: "" } : { name: line.slice(0, i), detail: line.slice(i + 3) };
}

function AboutPage() {
  const t = useContent();
  const leaders = useLeaders();
  const site = useSiteInfo();

  return (
    <>
      {/* Hero — the tagline is the page's one big statement */}
      <section className="relative overflow-hidden bg-deep text-deep-foreground">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-40 size-[34rem] rounded-full bg-[radial-gradient(circle,oklch(0.79_0.13_82/0.16),transparent_65%)]"
        />
        <div className="container-flc relative py-20 sm:py-28">
          <HeroReveal
            eyebrow={t("about.hero.eyebrow")}
            headingClassName="mt-5 max-w-4xl font-display text-4xl font-black leading-[1.05] sm:text-6xl lg:text-7xl"
            heading={t("about.hero.title")}
            body={
              <figure className="mt-10 flex max-w-2xl gap-5">
                <span aria-hidden="true" className="mt-2 h-px w-12 shrink-0 bg-accent" />
                <div>
                  <blockquote className="font-display text-lg italic leading-relaxed text-deep-foreground/85 sm:text-xl">
                    {t("about.hero.verse")}
                  </blockquote>
                  <figcaption className="mt-2 text-sm font-semibold text-accent">{t("about.hero.verseRef")}</figcaption>
                </div>
              </figure>
            }
          />
        </div>
      </section>

      {/* Vision & mission */}
      <Section tone="cream">
        <div className="grid gap-px overflow-hidden rounded-[2rem] border border-border bg-border lg:grid-cols-2">
          {(["vision", "mission"] as const).map((key, i) => (
            <Reveal key={key} delay={i * 0.08} className="h-full">
              <article className="flex h-full flex-col bg-card p-8 sm:p-12">
                <p className="text-sm font-semibold text-primary">{t(`about.${key}.title`)}</p>
                <p className="mt-5 font-display text-2xl leading-snug font-bold text-balance sm:text-3xl">
                  {t(`about.${key}.body`)}
                </p>
                <p className="mt-auto pt-8 text-sm text-muted-foreground">{t(`about.${key}.refs`)}</p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-deep px-8 py-6 text-deep-foreground">
          <p className="font-display text-xl font-bold">{t("about.vision.cta")}</p>
          <div className="flex flex-wrap gap-3">
            <PillLink to="/contact" variant="accent">
              Plan a visit
            </PillLink>
            <PillLink to="/membership" variant="light">
              Become a member
            </PillLink>
          </div>
        </div>
      </Section>

      {/* What we believe — shadcn/ui accordion */}
      <Section tone="white" id="beliefs">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <h2 className="font-display text-3xl font-black sm:text-5xl">{t("about.beliefs.title")}</h2>
            <p className="mt-4 max-w-sm text-muted-foreground">{t("about.beliefs.intro")}</p>
            <p className="mt-8 flex items-baseline gap-3">
              <span className="font-display text-6xl font-black text-primary">{BELIEF_COUNT}</span>
              <span className="text-sm text-muted-foreground">statements of faith</span>
            </p>
          </div>

          <Accordion type="single" collapsible defaultValue="belief-1" className="grid gap-3">
            {Array.from({ length: BELIEF_COUNT }, (_, i) => i + 1).map((n) => (
              <AccordionItem
                key={n}
                value={`belief-${n}`}
                className="rounded-2xl border border-border bg-secondary/40 px-5 transition-colors data-[state=open]:border-primary/25 data-[state=open]:bg-card data-[state=open]:shadow-[0_18px_40px_-28px_rgba(20,35,80,0.45)] sm:px-7"
              >
                <AccordionTrigger className="py-5 font-display text-lg font-bold hover:no-underline sm:text-xl">
                  {t(`about.belief.${n}.title`)}
                </AccordionTrigger>
                <AccordionContent className="space-y-3 pb-6 text-[15px] leading-relaxed text-muted-foreground">
                  {paragraphs(t(`about.belief.${n}.body`)).map((p) => (
                    <p key={p.slice(0, 32)}>{p}</p>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      {/* Leadership */}
      <Section tone="cream">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-primary">{t("about.leaders.eyebrow")}</p>
          <h2 className="mt-3 font-display text-3xl font-black sm:text-5xl">{t("about.leaders.title")}</h2>
          <p className="mt-4 text-muted-foreground">{t("about.leaders.intro")}</p>
        </div>
        <ul className="mt-10 grid gap-6 lg:grid-cols-2">
          {leaders.map((l, i) => (
            <Reveal key={l.name} delay={i * 0.1}>
              <li className="group grid h-full overflow-hidden rounded-[2rem] border border-border bg-card sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                <div className="overflow-hidden">
                  <img
                    src={l.img}
                    alt={`${l.name}, ${l.role} of Fountain of Life Church USA`}
                    loading="lazy"
                    className="aspect-[4/5] size-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03] sm:aspect-auto"
                  />
                </div>
                <div className="flex flex-col p-7">
                  <h3 className="font-display text-2xl font-bold">{l.name}</h3>
                  <p className="text-sm font-semibold text-primary">{l.role}</p>
                  <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                    {l.bio.map((para) => (
                      <p key={para.slice(0, 32)}>{para}</p>
                    ))}
                  </div>
                </div>
              </li>
            </Reveal>
          ))}
        </ul>
      </Section>

      {/* She Awakes & Awake Daily Devotional — bento */}
      <Section tone="white">
        <div className="grid gap-4 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <article className="grid h-full overflow-hidden rounded-[2rem] border border-border bg-cream md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
              <div className="flex flex-col p-8 sm:p-10">
                <span className="grid size-11 place-items-center rounded-full bg-accent text-accent-foreground">
                  <Sparkles className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-6 font-display text-3xl font-black">{t("about.sheawakes.title")}</h2>
                <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-muted-foreground">
                  {paragraphs(t("about.sheawakes.body")).map((p) => (
                    <p key={p.slice(0, 32)}>{p}</p>
                  ))}
                </div>
                <PillLink to="/ministries" hash="cells" variant="primary" className="mt-8 w-fit">
                  Join She Awakes
                </PillLink>
              </div>
              <img
                src={t("about.sheawakes.image")}
                alt="Evang. Josephine Akuma, who leads She Awakes"
                loading="lazy"
                className="h-72 w-full object-cover object-top md:h-full"
              />
            </article>
          </Reveal>
          <Reveal delay={0.08}>
            <article className="flex h-full flex-col rounded-[2rem] bg-deep p-8 text-deep-foreground sm:p-10">
              <span className="grid size-11 place-items-center rounded-full bg-deep-foreground/10 text-accent">
                <BookOpen className="size-5" aria-hidden="true" />
              </span>
              <h2 className="mt-6 font-display text-3xl font-black">{t("about.awake.title")}</h2>
              <p className="mt-4 text-[15px] leading-relaxed text-deep-foreground/75">{t("about.awake.body")}</p>
              <div className="mt-auto flex flex-col gap-3 pt-8">
                <PillLink to="/devotional" variant="accent">
                  Read today's devotional
                </PillLink>
                <Link
                  to="/devotional"
                  hash="monthly-archives"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-deep-foreground/80 hover:text-accent"
                >
                  Download a monthly edition <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>
        </div>
      </Section>

      {/* Church services — shadcn/ui tabs */}
      <section className="bg-deep py-20 text-deep-foreground sm:py-24">
        <div className="container-flc">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-black sm:text-5xl">{t("about.services.title")}</h2>
              <p className="mt-3 text-deep-foreground/70">{t("about.services.intro")}</p>
            </div>
            <PillLink to="/livestream" variant="accent">
              Watch online
            </PillLink>
          </div>

          <Tabs defaultValue="weekly" className="mt-10">
            <TabsList className="h-auto flex-wrap gap-1 rounded-full bg-deep-foreground/10 p-1.5 text-deep-foreground/70">
              {(
                [
                  ["weekly", "Weekly", CalendarDays],
                  ["monthly", "Monthly", Repeat],
                  ["other", "Classes & more", Sparkles],
                ] as const
              ).map(([value, label, Icon]) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className="gap-2 rounded-full px-4 py-2 text-sm font-semibold data-[state=active]:bg-cream data-[state=active]:text-deep data-[state=active]:shadow-none focus-visible:ring-accent focus-visible:ring-offset-deep"
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {(["weekly", "monthly", "other"] as const).map((key) => (
              <TabsContent key={key} value={key} className="mt-6">
                <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {lines(t(`about.services.${key}`)).map((line) => {
                    const { name, detail } = splitEntry(line);
                    return (
                      <li key={line} className="rounded-2xl border border-deep-foreground/15 bg-deep-foreground/[0.04] p-6">
                        <p className="font-display text-xl font-bold">{name}</p>
                        {detail ? <p className="mt-2 text-sm leading-relaxed text-deep-foreground/75">{detail}</p> : null}
                      </li>
                    );
                  })}
                </ul>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* Get involved */}
      <Section tone="cream">
        <div className="grid gap-4 md:grid-cols-3">
          <article className="flex flex-col rounded-[2rem] border border-border bg-card p-8">
            <HandHeart className="size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-5 font-display text-2xl font-bold">{t("about.volunteer.title")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("about.volunteer.body")}</p>
            <div className="mt-auto pt-6">
              <PillLink to="/ministries" hash="ministry-units" variant="outline">
                Join a ministry unit
              </PillLink>
            </div>
          </article>
          <article className="flex flex-col rounded-[2rem] border border-border bg-card p-8">
            <Sparkles className="size-7 text-primary" aria-hidden="true" />
            <h2 className="mt-5 font-display text-2xl font-bold">{t("about.partner.title")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t("about.partner.body")}</p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <PillLink to="/give" variant="primary">
                Become a partner
              </PillLink>
              <a
                href={telHref(site.phone)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-primary/30 px-5 text-sm font-semibold text-primary hover:bg-secondary"
              >
                <Phone className="size-4" aria-hidden="true" />
                {site.phone}
              </a>
            </div>
          </article>
          <article className="flex flex-col rounded-[2rem] bg-accent p-8 text-accent-foreground">
            <MessageCircle className="size-7" aria-hidden="true" />
            <h2 className="mt-5 font-display text-2xl font-bold">Questions?</h2>
            <p className="mt-3 text-sm leading-relaxed">{t("about.questions.body")}</p>
            <p className="mt-4 text-sm font-semibold">
              <a href={telHref(site.phone)} className="underline-offset-4 hover:underline">
                {site.phone}
              </a>
              <br />
              <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
                {site.email}
              </a>
            </p>
            <div className="mt-auto pt-6">
              <PillLink to="/contact" variant="primary">
                Contact us
              </PillLink>
            </div>
          </article>
        </div>
      </Section>
    </>
  );
}
