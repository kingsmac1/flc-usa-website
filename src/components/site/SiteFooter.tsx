import { Link } from "@tanstack/react-router";
import { useState } from "react";
import logo from "@/assets/images/flcusa-logo.png";
import { SITE } from "@/data/site";
import { useContent } from "@/lib/content";
import { telHref, useSiteInfo } from "@/lib/siteInfo";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { PillButton } from "./ui";
import { SuccessModal } from "./SuccessModal";
import { notifyFormSubmission } from "@/lib/forms";

const columns = [
  {
    title: "Ministries",
    links: [
      { label: "Join a ministry unit", to: "/ministries" as const, hash: "ministry-units" },
      { label: "Join a cell", to: "/ministries" as const, hash: "cells" },
      { label: "Prayer Request", to: "/prayer-request" as const },
      { label: "Upcoming Programs", to: "/programs" as const },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Livestream", to: "/livestream" as const },
      { label: "Daily Devotional", to: "/devotional" as const },
      { label: "Teachings", to: "/teachings" as const },
      { label: "Book Store", to: "/books" as const },
    ],
  },
  {
    title: "Church",
    links: [
      { label: "About Us", to: "/about" as const },
      { label: "Give", to: "/give" as const },
      { label: "Partnership", to: "/partnership" as const },
      { label: "Contact", to: "/contact" as const },
      { label: "Plan a Visit", to: "/contact" as const },
    ],
  },
  {
    title: "Next Steps",
    links: [
      { label: "Prayer of Salvation", to: "/salvation" as const },
      { label: "Become a Member", to: "/membership" as const },
      { label: "Check In", to: "/checkin" as const },
      { label: "Blog", to: "/blog" as const },
    ],
  },
];

export function SiteFooter() {
  const t = useContent();
  const site = useSiteInfo();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "already" | "error">("idle");
  const [showSuccess, setShowSuccess] = useState(false);

  async function handleNewsletterSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isSupabaseConfigured) {
      setStatus("error");
      return;
    }
    const form = e.currentTarget;
    const email = String(new FormData(form).get("email") ?? "").trim();
    if (!email) return;
    setStatus("sending");
    const { error } = await supabase.from("newsletter_subscribers").insert({ email });
    if (error) {
      // Postgres unique_violation — this email is already subscribed.
      setStatus(error.code === "23505" ? "already" : "error");
      return;
    }
    void notifyFormSubmission({
      formName: "newsletter signup",
      fields: [{ label: "Email", value: email }],
      submitterEmail: email,
      templateKey: "newsletter_confirmation",
    });
    form.reset();
    setStatus("sent");
    setShowSuccess(true);
  }

  return (
    <footer className="bg-deep text-deep-foreground">
      <div className="container-flc grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr]">
        <div>
          <div className="flex items-center gap-3">
            <img src={logo} alt={`${SITE.short} logo`} className="size-12 object-contain" />
            <span className="font-display text-lg font-black">Fountain of Life Church USA</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-deep-foreground/75">{site.tagline}</p>

          <form
            className="mt-6 max-w-sm"
            onSubmit={handleNewsletterSubmit}
            aria-label="Newsletter signup"
          >
            <label htmlFor="footer-newsletter" className="text-sm font-semibold">
              {t("footer.newsletter")}
            </label>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                id="footer-newsletter"
                name="email"
                required
                type="email"
                placeholder="you@example.com"
                className="min-h-11 w-full rounded-full border border-deep-foreground/25 bg-deep-foreground/5 px-4 text-sm text-deep-foreground placeholder:text-deep-foreground/50 focus-visible:outline-2 focus-visible:outline-accent"
              />
              <PillButton type="submit" variant="accent" className="shrink-0" disabled={status === "sending"}>
                {status === "sending" ? "Subscribing…" : "Subscribe"}
              </PillButton>
            </div>
            <p aria-live="polite" className="mt-2 text-xs text-deep-foreground/70">
              {status === "sent" && "Thanks — you're on the list!"}
              {status === "already" && "You're already subscribed — thank you!"}
              {status === "error" && "Something went wrong. Please try again."}
            </p>
          </form>

          <p className="mt-6 max-w-sm text-sm text-deep-foreground/80">
            {t("footer.gift.text")}{" "}
            <a
              href={t("footer.gift.url")}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-accent underline underline-offset-4"
            >
              {t("footer.gift.link")}
            </a>
          </p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="font-display text-sm font-bold tracking-wide uppercase text-accent">{col.title}</h2>
              <ul className="mt-4 space-y-2 text-sm text-deep-foreground/80">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} {...("hash" in l ? { hash: l.hash } : {})} className="hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="font-display text-sm font-bold tracking-wide uppercase text-accent">Contact</h2>
            <address className="mt-4 space-y-2 text-sm text-deep-foreground/80 not-italic">
              <p>{site.address}</p>
              <p>
                <a className="hover:text-accent" href={telHref(site.phone)}>{site.phone}</a>
              </p>
              <p>
                <a className="hover:text-accent" href={`mailto:${site.email}`}>{site.email}</a>
              </p>
            </address>
            <ul className="mt-4 flex flex-wrap gap-3 text-sm text-deep-foreground/80">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a className="hover:text-accent" href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-deep-foreground/15">
        <div className="container-flc flex flex-col gap-2 py-5 text-xs text-deep-foreground/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Fountain of Life Church USA. All rights reserved.{" "}<span className="whitespace-nowrap">· Website by <a href="https://emkaydigitals.com" target="_blank" rel="noopener" className="underline-offset-2 hover:underline">Emkay Digitals</a></span></p>
          <p>{site.serviceTimes}</p>
        </div>
      </div>

      <SuccessModal
        open={showSuccess}
        onOpenChange={setShowSuccess}
        title="You're on the list!"
        message="Thanks for subscribing — we'll keep you inspired."
      />
    </footer>
  );
}