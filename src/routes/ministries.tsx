import { createFileRoute } from "@tanstack/react-router";
import { useId, useState } from "react";
import { Check } from "lucide-react";
import { PillButton, Section, SectionHeading } from "@/components/site/ui";
import { SuccessModal } from "@/components/site/SuccessModal";
import { CELLS, MINISTRY_UNITS } from "@/data/ministries";
import { notifyFormSubmission } from "@/lib/forms";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { useContent } from "@/lib/content";
import { useSiteInfo } from "@/lib/siteInfo";

const title = "Ministries | Fountain of Life Church USA";
const description =
  "Serve in a ministry unit or join a cell at Fountain of Life Church USA — ushering, worship, media, children's church, outreach, She Awake, men, youth and more.";

export const Route = createFileRoute("/ministries")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/ministries" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/ministries" }],
  }),
  component: MinistriesPage,
});

const fieldClass =
  "mt-2 w-full rounded-2xl border border-border bg-secondary px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-accent";

function MinistriesPage() {
  const t = useContent();
  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow={t("ministries.hero.eyebrow")}
          title={t("ministries.hero.title")}
          intro={t("ministries.hero.intro")}
          animated
        />
      </Section>

      <Section tone="cream" id="ministry-units">
        <JoinRequestForm
          kind="unit"
          heading={t("ministries.units.title")}
          intro={t("ministries.units.intro")}
          options={MINISTRY_UNITS.map((u) => ({ value: u.value, label: u.label }))}
          otherLabel="Which unit would you like to join?"
          notesLabel="Any experience or skills we should know about? (optional)"
          submitLabel="Send my request"
          successTitle="Request sent!"
          successMessage="Thank you for offering to serve. A unit leader will be in touch with you shortly."
        />
      </Section>

      <Section tone="white" id="cells">
        <JoinRequestForm
          kind="cell"
          heading={t("ministries.cells.title")}
          intro={t("ministries.cells.intro")}
          options={CELLS.map((c) => ({ value: c.value, label: c.label, group: c.group, body: t(`ministries.cell.${c.value}.body`) }))}
          otherLabel="Which cell, or where do you live?"
          notesLabel="Anything else you'd like us to know? (optional)"
          submitLabel="Join this cell"
          successTitle="You're in!"
          successMessage="Thank you for joining a cell. A cell leader will contact you with meeting details soon."
          variant="cards"
        />
      </Section>
    </>
  );
}

type Option = { value: string; label: string; group?: string; body?: string };

function JoinRequestForm({
  kind,
  heading,
  intro,
  options,
  otherLabel,
  notesLabel,
  submitLabel,
  successTitle,
  successMessage,
  variant = "chips",
}: {
  kind: "unit" | "cell";
  heading: string;
  intro: string;
  options: Option[];
  otherLabel: string;
  notesLabel: string;
  submitLabel: string;
  successTitle: string;
  successMessage: string;
  variant?: "chips" | "cards";
}) {
  const groupId = useId();
  const site = useSiteInfo();
  const [choice, setChoice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const chosen = options.find((o) => o.value === choice);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!chosen) {
      setError(kind === "unit" ? "Choose the unit you'd like to join." : "Choose the cell you'd like to join.");
      return;
    }
    if (!isSupabaseConfigured) {
      setError(`This can't be sent right now — please email ${site.email}.`);
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const other = String(data.get("other") ?? "").trim();
    const notes = String(data.get("notes") ?? "").trim();
    setSubmitting(true);
    const { error: supabaseError } = await supabase.from("ministry_join_requests").insert({
      kind,
      choice: chosen.label,
      other_detail: other || null,
      name,
      email,
      phone: phone || null,
      notes: notes || null,
    });
    setSubmitting(false);
    if (supabaseError) {
      setError(`Your request didn't send. Try again, or email ${site.email}.`);
      return;
    }
    void notifyFormSubmission({
      formName: kind === "unit" ? "ministry unit request" : "cell request",
      fields: [
        { label: kind === "unit" ? "Unit" : "Cell", value: chosen.label },
        { label: "Details", value: other },
        { label: "Name", value: name },
        { label: "Email", value: email },
        { label: "Phone", value: phone },
        { label: "Notes", value: notes },
      ],
      submitterEmail: email,
      templateKey: "contact_confirmation",
      variables: { name },
    });
    form.reset();
    setChoice("");
    setShowSuccess(true);
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby={`${groupId}-title`}
      className="grid gap-8 rounded-[2rem] border border-border bg-card p-6 sm:p-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-10"
    >
      <div>
        <h2 id={`${groupId}-title`} className="font-display text-2xl font-bold sm:text-3xl">
          {heading}
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{intro}</p>

        <fieldset className="mt-6">
          <legend className="text-sm font-semibold">{kind === "unit" ? "Ministry unit" : "Cell"}</legend>
          <div
            className={cn(
              "mt-3 grid gap-2",
              variant === "cards" ? "sm:grid-cols-2" : "grid-cols-2 sm:grid-cols-3",
            )}
          >
            {options.map((o) => {
              const on = choice === o.value;
              return (
                <label
                  key={o.value}
                  className={cn(
                    "relative flex cursor-pointer rounded-2xl border transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                    variant === "cards" ? "flex-col gap-1 p-4" : "items-center gap-2 px-3 py-2.5 text-sm",
                    on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary/60 hover:border-primary/40",
                  )}
                >
                  <input
                    type="radio"
                    name={`${groupId}-choice`}
                    value={o.value}
                    checked={on}
                    onChange={() => setChoice(o.value)}
                    className="sr-only"
                  />
                  {variant === "cards" ? (
                    <>
                      <span className={cn("text-xs font-semibold", on ? "text-primary-foreground/75" : "text-muted-foreground")}>
                        {o.group}
                      </span>
                      <span className="font-display text-lg font-bold">{o.label}</span>
                      <span className={cn("text-sm", on ? "text-primary-foreground/80" : "text-muted-foreground")}>
                        {o.body}
                      </span>
                    </>
                  ) : (
                    <span className="font-medium">{o.label}</span>
                  )}
                  {on ? (
                    <Check
                      className={cn("size-4 shrink-0", variant === "cards" ? "absolute right-4 top-4" : "ml-auto")}
                      aria-hidden="true"
                    />
                  ) : null}
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>

      <div className="lg:border-l lg:border-border lg:pl-10">
        <p className="text-sm font-semibold">
          {chosen ? (
            <>
              Joining <span className="text-primary">{chosen.label === "Others (specify)" ? "another unit" : chosen.label}</span>
            </>
          ) : (
            "Your details"
          )}
        </p>
        {choice === "other" ? (
          <label className="mt-4 block text-sm font-semibold">
            {otherLabel}
            <input required name="other" type="text" className={fieldClass} />
          </label>
        ) : null}
        <label className="mt-4 block text-sm font-semibold">
          Full name
          <input required name="name" type="text" autoComplete="name" className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Email
          <input required name="email" type="email" autoComplete="email" className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          Phone (optional)
          <input name="phone" type="tel" autoComplete="tel" className={fieldClass} />
        </label>
        <label className="mt-4 block text-sm font-semibold">
          {notesLabel}
          <textarea name="notes" rows={3} className={fieldClass} />
        </label>
        <PillButton type="submit" variant="accent" className="mt-6 w-full" disabled={submitting}>
          {submitting ? "Sending…" : submitLabel}
        </PillButton>
        {error ? (
          <p role="alert" className="mt-3 text-xs text-destructive">
            {error}
          </p>
        ) : null}
      </div>

      <SuccessModal open={showSuccess} onOpenChange={setShowSuccess} title={successTitle} message={successMessage} />
    </form>
  );
}
