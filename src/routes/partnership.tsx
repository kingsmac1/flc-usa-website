import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { HandHeart, Loader2, Repeat, ShieldCheck } from "lucide-react";
import { PillButton, Section, SectionHeading } from "@/components/site/ui";
import { startGiving } from "@/lib/giving.functions";
import { cn } from "@/lib/utils";

const title = "Partnership | Fountain of Life Church USA";
const description =
  "Become a monthly ministry partner of Fountain of Life Church USA. Choose a partnership package from Bronze to Titanium and help take the gospel further.";

export const Route = createFileRoute("/partnership")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/partnership" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/partnership" }],
  }),
  component: PartnershipPage,
});

type Tier = { name: string; amount: number; open?: boolean };

const TIERS: Tier[] = [
  { name: "Bronze", amount: 25 },
  { name: "Silver", amount: 50 },
  { name: "Gold", amount: 100 },
  { name: "Emerald", amount: 150 },
  { name: "Sapphire", amount: 250 },
  { name: "Ruby", amount: 500 },
  { name: "Titanium", amount: 1000, open: true },
];

function PartnershipPage() {
  const submit = useServerFn(startGiving);
  const [pendingTier, setPendingTier] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [titaniumAmount, setTitaniumAmount] = useState("1000");
  const [email, setEmail] = useState("");

  async function join(tier: Tier) {
    const amount = tier.open ? Number(titaniumAmount) : tier.amount;
    if (!amount || amount < tier.amount) {
      setStatus(`The ${tier.name} partnership starts at $${tier.amount.toLocaleString()} per month.`);
      return;
    }
    setPendingTier(tier.name);
    setStatus(null);
    try {
      const result = await submit({
        data: {
          amount,
          frequency: "Monthly",
          fund: `Partnership — ${tier.name}`,
          email: email || undefined,
          origin: window.location.origin,
          returnPath: "/partnership",
        },
      });
      if (result.url) {
        window.location.href = result.url;
        return;
      }
      setStatus(result.message);
    } catch {
      setStatus("Something went wrong starting your partnership. Please try again.");
    } finally {
      setPendingTier(null);
    }
  }

  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow="Partnership"
          title="Partner with us every month"
          intro="Ministry partners stand with us month after month, so we can reach our city, care for families and take the gospel further. Choose the package that fits you. It renews monthly through secure checkout."
        />
      </Section>

      <Section tone="cream">
        <div className="mb-8 max-w-md">
          <label className="block text-sm font-semibold">
            Email for your receipt (optional)
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-2 w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm focus-visible:outline-2 focus-visible:outline-accent"
            />
          </label>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TIERS.map((tier) => {
            const busy = pendingTier === tier.name;
            return (
              <li
                key={tier.name}
                className={cn(
                  "flex flex-col rounded-3xl border border-border bg-card p-6",
                  tier.open && "bg-deep text-deep-foreground",
                )}
              >
                <HandHeart className={cn("size-6", tier.open ? "text-accent" : "text-primary")} aria-hidden="true" />
                <h3 className="mt-4 font-display text-xl font-bold">{tier.name}</h3>
                <p className="mt-2 font-display text-3xl font-bold">
                  ${tier.amount.toLocaleString()}
                  {tier.open ? <span className="text-xl">+</span> : null}
                  <span className={cn("ml-1 text-sm font-normal", tier.open ? "text-deep-foreground/75" : "text-muted-foreground")}>
                    / month
                  </span>
                </p>
                {tier.open ? (
                  <label className="mt-4 block text-sm font-semibold">
                    Your monthly amount (USD)
                    <input
                      type="number"
                      inputMode="decimal"
                      min={tier.amount}
                      step="1"
                      value={titaniumAmount}
                      onChange={(e) => setTitaniumAmount(e.target.value)}
                      className="mt-2 w-full rounded-2xl border border-border bg-secondary px-4 py-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-accent"
                    />
                  </label>
                ) : null}
                <PillButton
                  type="button"
                  variant="accent"
                  className="mt-6 w-full"
                  disabled={pendingTier !== null}
                  onClick={() => join(tier)}
                >
                  {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                  {busy ? "Starting checkout…" : `Become a ${tier.name} partner`}
                </PillButton>
              </li>
            );
          })}
        </ul>

        <p aria-live="polite" className="mt-5 min-h-5 text-sm text-muted-foreground">
          {status}
        </p>

        <p className="mt-6 text-sm text-muted-foreground">
          Prefer a one-time gift, tithe or offering?{" "}
          <Link to="/give" className="font-semibold text-primary underline underline-offset-4">
            Go to the Give page
          </Link>
          .
        </p>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {[
            { icon: Repeat, title: "Monthly and flexible", body: "Your partnership renews automatically each month." },
            { icon: ShieldCheck, title: "Secure checkout", body: "Card details go straight to a certified payment provider, never to the church." },
          ].map(({ icon: Icon, title: heading, body }) => (
            <li key={heading} className="flex gap-3 rounded-2xl border border-border bg-card p-4">
              <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">{heading}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
