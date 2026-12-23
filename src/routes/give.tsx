import { Link, createFileRoute } from "@tanstack/react-router";
import { Repeat, ShieldCheck } from "lucide-react";
import { GiveWidget } from "@/components/site/GiveWidget";
import { GivingMethods } from "@/components/site/GivingMethods";
import { Section, SectionHeading } from "@/components/site/ui";
import { useContent } from "@/lib/content";
import { useSiteInfo } from "@/lib/siteInfo";

const title = "Give | Fountain of Life Church USA";
const description =
  "Support the mission of Fountain of Life Church USA with a one-time or recurring offering toward ministry, outreach and missions.";

export const Route = createFileRoute("/give")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/give" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/give" }],
  }),
  component: GivePage,
});

function GivePage() {
  const t = useContent();
  const site = useSiteInfo();
  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow={t("give.hero.eyebrow")}
          title={t("give.hero.title")}
          intro={t("give.hero.intro")}
        />
      </Section>

      <Section tone="cream">
        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
          <div className="grid gap-4">
            <GiveWidget />
            <ul className="grid gap-3 sm:grid-cols-2">
              {[
                { icon: Repeat, title: "Weekly or monthly", body: "Choose a recurring offering in the form and it repeats automatically." },
                { icon: ShieldCheck, title: "Secure checkout", body: "Card details go straight to a certified payment provider, never to the church." },
              ].map(({ icon: Icon, title: t, body }) => (
                <li key={t} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
                  <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold">{t}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 lg:sticky lg:top-28">
            <GivingMethods />
            <div className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm font-semibold">Want to give every month?</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Become a ministry partner with a monthly package from $25.
              </p>
              <Link to="/partnership" className="mt-2 inline-block text-sm font-semibold text-primary underline underline-offset-4">
                See partnership packages
              </Link>
            </div>
            <p className="px-2 text-sm text-muted-foreground">
              You can also give in person at {site.address}.{" "}
              <Link to="/contact" className="font-semibold text-primary underline underline-offset-4">
                Questions about giving?
              </Link>
            </p>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading
          eyebrow={t("give.details.eyebrow")}
          title={t("give.details.title")}
          intro={t("give.details.intro")}
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="rounded-3xl bg-deep p-6 text-deep-foreground">
              <h3 className="font-display text-lg font-bold">{t(`give.option.${n}.title`)}</h3>
              <p className="mt-2 text-sm text-deep-foreground/75">{t(`give.option.${n}.body`)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm text-muted-foreground">{t("give.note")}</p>
      </Section>
    </>
  );
}
