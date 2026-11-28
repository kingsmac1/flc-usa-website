import { createFileRoute } from "@tanstack/react-router";
import { Card, Section, SectionHeading } from "@/components/site/ui";
import { useContent } from "@/lib/content";
import { useLeaders } from "@/lib/siteInfo";
import { Reveal } from "@/components/site/motion";
import { CtaBand } from "@/components/site/CtaBand";

const title = "About Us | Fountain of Life Church USA";
const description =
  "Our mission, vision, history and leadership team at Fountain of Life Church USA in Indianapolis, Indiana.";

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


function AboutPage() {
  const t = useContent();
  const leaders = useLeaders();
  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow={t("about.hero.eyebrow")}
          title={t("about.hero.title")}
          intro={t("about.hero.intro")}
          animated
        />
      </Section>

      <Section tone="cream">
        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal>
            <Card>
              <h2 className="font-display text-2xl font-bold">{t("about.mission.title")}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{t("about.mission.body")}</p>
            </Card>
          </Reveal>
          <Reveal delay={0.1}>
            <Card>
              <h2 className="font-display text-2xl font-bold">{t("about.vision.title")}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{t("about.vision.body")}</p>
            </Card>
          </Reveal>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading
          eyebrow={t("about.beliefs.eyebrow")}
          title={t("about.beliefs.title")}
          intro={t("about.beliefs.intro")}
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n, i) => (
            <Reveal key={n} delay={i * 0.08}>
              <li>
                <Card className="h-full">
                  <h3 className="font-display text-lg font-bold">{t(`about.belief.${n}.title`)}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{t(`about.belief.${n}.body`)}</p>
                </Card>
              </li>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="cream">
        <SectionHeading
          eyebrow={t("about.leaders.eyebrow")}
          title={t("about.leaders.title")}
          intro={t("about.leaders.intro")}
        />
        <ul className="mt-10 grid gap-8 lg:grid-cols-2">
          {leaders.map((l, i) => (
            <Reveal key={l.name} delay={i * 0.1}>
              <li className="overflow-hidden rounded-[2rem] border border-border bg-card">
                <img
                  src={l.img}
                  alt={`${l.name}, ${l.role} of Fountain of Life Church USA`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover object-top"
                />
                <div className="p-7">
                  <h3 className="font-display text-2xl font-bold">{l.name}</h3>
                  <p className="text-sm font-semibold text-muted-foreground">{l.role}</p>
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

      <CtaBand items={["visit", "prayer"]} tone="white" />
    </>
  );
}