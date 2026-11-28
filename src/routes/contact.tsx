import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { PillButton, PillLink, Section, SectionHeading } from "@/components/site/ui";
import { useContent } from "@/lib/content";
import { telHref, useSiteInfo } from "@/lib/siteInfo";
import { SocialFollow } from "@/components/site/SocialFollow";
import { CtaBand } from "@/components/site/CtaBand";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { SuccessModal } from "@/components/site/SuccessModal";
import { notifyFormSubmission } from "@/lib/forms";

const title = "Contact Us | Fountain of Life Church USA";
const description =
  "Reach Fountain of Life Church USA in Indianapolis — visit us, call, email or send a message to the team.";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/contact" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const PURPOSES = [
  "General enquiry",
  "Plan a visit",
  "Prayer or counselling",
  "Join a ministry unit or cell",
  "Partnership or giving",
  "Share a testimony",
  "Other",
];

const fieldClass =
  "mt-2 w-full rounded-2xl border border-border bg-secondary px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-accent";

function ContactPage() {
  const t = useContent();
  const site = useSiteInfo();
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!isSupabaseConfigured) {
      setError("Sorry, messages can't be sent right now — please email us directly.");
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const purpose = String(data.get("purpose") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    setSubmitting(true);
    let { error: supabaseError } = await supabase.from("contact_messages").insert({
      name,
      email,
      purpose,
      message,
    });
    // Before the `purpose` column is added (supabase/03-november-2026-updates.sql),
    // keep the message rather than lose it: send it with the purpose folded in.
    if (supabaseError?.code === "PGRST204") {
      ({ error: supabaseError } = await supabase.from("contact_messages").insert({
        name,
        email,
        message: `[${purpose}] ${message}`,
      }));
    }
    setSubmitting(false);
    if (supabaseError) {
      setError("Something went wrong sending your message. Please try again.");
      return;
    }
    void notifyFormSubmission({
      formName: "contact message",
      fields: [
        { label: "Name", value: name },
        { label: "Email", value: email },
        { label: "Purpose", value: purpose },
        { label: "Message", value: message },
      ],
      submitterEmail: email,
      templateKey: "contact_confirmation",
      variables: { name },
    });
    form.reset();
    setSent(true);
    setShowSuccess(true);
  }

  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow={t("contact.hero.eyebrow")}
          title={t("contact.hero.title")}
          intro={t("contact.hero.intro")}
          animated
        />
      </Section>

      <Section tone="cream">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <form
            className="rounded-3xl border border-border bg-card p-7"
            onSubmit={handleSubmit}
          >
            <h2 className="font-display text-xl font-bold">{t("contact.form.title")}</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Name
                <input required name="name" type="text" autoComplete="name" className={fieldClass} />
              </label>
              <label className="text-sm font-semibold">
                Email
                <input required name="email" type="email" autoComplete="email" className={fieldClass} />
              </label>
            </div>
            <label className="mt-5 block text-sm font-semibold">
              Purpose
              <select required name="purpose" defaultValue={PURPOSES[0]} className={fieldClass}>
                {PURPOSES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </label>
            <label className="mt-5 block text-sm font-semibold">
              Message
              <textarea required name="message" rows={6} className={fieldClass} />
            </label>
            <PillButton type="submit" className="mt-6" disabled={submitting}>
              {submitting ? "Sending…" : "Send message"}
            </PillButton>
            <p aria-live="polite" className="mt-3 text-xs text-muted-foreground">
              {sent
                ? "Thanks! Your message has been received — our team will get back to you shortly."
                : t("contact.form.note")}
            </p>
            {error && (
              <p role="alert" className="mt-2 text-xs text-destructive">
                {error}
              </p>
            )}
          </form>

          <div className="grid gap-6">
            <div className="rounded-3xl border border-border bg-card p-7">
              <h2 className="font-display text-xl font-bold">{t("contact.visit.title")}</h2>
              <ul className="mt-4 grid gap-3 text-sm text-muted-foreground">
                <li className="flex gap-3">
                  <MapPin className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  {site.address}
                </li>
                <li className="flex gap-3">
                  <Phone className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <a href={telHref(site.phone)}>{site.phone}</a>
                </li>
                <li className="flex gap-3">
                  <Mail className="size-5 shrink-0 text-primary" aria-hidden="true" />
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                </li>
              </ul>
              <PillLink to="/give" variant="outline" className="mt-6">
                Give to the ministry
              </PillLink>
            </div>

            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              <iframe
                title="Map showing the location of Fountain of Life Church USA"
                loading="lazy"
                className="h-64 w-full border-0"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-86.2758%2C39.7251%2C-86.2498%2C39.7391&layer=mapnik&marker=39.73212%2C-86.2628"
              />
            </div>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <SocialFollow />
      </Section>

      <CtaBand items={["prayer", "give"]} tone="cream" />

      <SuccessModal
        open={showSuccess}
        onOpenChange={setShowSuccess}
        title="Message sent!"
        message="Thanks for reaching out — our team will get back to you shortly."
      />
    </>
  );
}