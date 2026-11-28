import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, ExternalLink, Loader2, ShoppingBag } from "lucide-react";
import { Section, SectionHeading } from "@/components/site/ui";
import { getBooks, BOOK_CATEGORIES, type Book } from "@/data/books";
import { startBookPurchase } from "@/lib/bookstore.functions";
import { cn } from "@/lib/utils";
import { CtaBand } from "@/components/site/CtaBand";
import { useContent } from "@/lib/content";

const title = "Book Store | Fountain of Life Church USA";
const description =
  "Browse books, devotionals and study guides from the ministry of Fountain of Life Church USA.";

export const Route = createFileRoute("/books")({
  loader: async () => ({ books: await getBooks() }),
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/books" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: "/books" }],
  }),
  component: BooksPage,
});

function BooksPage() {
  const t = useContent();
  const { books } = Route.useLoaderData();
  const [category, setCategory] = useState<string>("All");

  const visible = useMemo(
    () => (category === "All" ? books : books.filter((b) => b.category === category)),
    [books, category],
  );

  const [orderStatus, setOrderStatus] = useState<string | null>(null);
  useEffect(() => {
    setOrderStatus(new URLSearchParams(window.location.search).get("order"));
  }, []);

  return (
    <>
      <Section tone="deep">
        <SectionHeading
          tone="light"
          eyebrow={t("books.hero.eyebrow")}
          title={t("books.hero.title")}
          intro={t("books.hero.intro")}
        />
      </Section>

      <Section tone="cream">
        {orderStatus === "success" ? (
          <p role="status" className="mb-6 flex items-center gap-2 rounded-2xl border border-primary/20 bg-card p-4 text-sm font-semibold">
            <CheckCircle2 className="size-5 text-primary" aria-hidden="true" />
            Thank you — your order is paid. We'll email you when it's ready for pickup or on its way.
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter books by category">
          {BOOK_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                "min-h-11 rounded-full border px-5 text-sm font-semibold transition-colors",
                category === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-secondary",
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((book) => (
            <li key={book.id} className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card">
              <img
                src={book.cover}
                alt={`Cover of ${book.title}`}
                loading="lazy"
                className="aspect-[3/4] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">{book.category}</p>
                <h2 className="mt-2 font-display text-lg font-bold">{book.title}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{book.author}</p>
                <p className="mt-2 text-sm text-muted-foreground">{book.description}</p>
                <p className="mt-3 font-display text-xl font-black text-primary">{book.price}</p>
                <BuyOptions book={book} />
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand items={["give", "prayer"]} tone="white" />
    </>
  );
}

const fieldClass =
  "mt-1.5 w-full rounded-2xl border border-border bg-secondary px-3.5 py-2.5 text-sm focus-visible:outline-2 focus-visible:outline-accent";

/** Church bookstore (Stripe, same as offerings) or Amazon. */
function BuyOptions({ book }: { book: Book }) {
  const submit = useServerFn(startBookPurchase);
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [delivery, setDelivery] = useState<"pickup" | "ship">("pickup");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function onCheckout(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setStatus(null);
    try {
      const result = await submit({
        data: {
          slug: book.id,
          quantity: Math.max(1, Math.min(50, Number(quantity) || 1)),
          delivery,
          email: email || undefined,
          origin: window.location.origin,
        },
      });
      if (result.url) {
        window.location.href = result.url;
        return;
      }
      setStatus(result.message);
    } catch {
      setStatus("Checkout didn't start. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-auto pt-6">
      {open ? (
        <form onSubmit={onCheckout} className="rounded-2xl border border-border bg-secondary/50 p-4" aria-label={`Buy ${book.title} from the church bookstore`}>
          <div className="grid grid-cols-[5rem_1fr] gap-3">
            <label className="text-xs font-semibold">
              Quantity
              <input type="number" min="1" max="50" value={quantity} onChange={(e) => setQuantity(e.target.value)} className={fieldClass} />
            </label>
            <label className="text-xs font-semibold">
              Delivery
              <select value={delivery} onChange={(e) => setDelivery(e.target.value as "pickup" | "ship")} className={fieldClass}>
                <option value="pickup">Pick up at church</option>
                <option value="ship">Ship to me (US)</option>
              </select>
            </label>
          </div>
          <label className="mt-3 block text-xs font-semibold">
            Email for your receipt (optional)
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={fieldClass} />
          </label>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground hover:brightness-95 disabled:opacity-60"
            >
              {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              {pending ? "Starting checkout…" : "Continue to checkout"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="min-h-11 rounded-full px-4 text-sm font-semibold text-muted-foreground hover:text-foreground">
              Cancel
            </button>
          </div>
          <p aria-live="polite" className="mt-2 text-xs text-muted-foreground">{status}</p>
        </form>
      ) : (
        <div className="grid gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground hover:brightness-95"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Buy from church bookstore
          </button>
          {book.buyUrl ? (
            <a
              href={book.buyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-primary/30 px-6 text-sm font-semibold text-primary hover:bg-secondary"
            >
              Buy on Amazon
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      )}
    </div>
  );
}
