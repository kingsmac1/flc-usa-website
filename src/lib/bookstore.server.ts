import { supabase } from "@/lib/supabase";

export type BookPurchaseInput = {
  slug: string;
  quantity: number;
  delivery: "pickup" | "ship";
  email?: string | undefined;
  origin: string;
};

export type BookCheckoutResult = { url: string | null; message: string };

/** "$14.99" → 1499. Returns null when the price isn't a usable amount. */
export function priceToCents(price: string): number | null {
  const n = Number(price.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

/**
 * Church bookstore checkout — the same Stripe Checkout used for offerings.
 * The price is read from cms_books on the server, never trusted from the
 * browser. Without STRIPE_SECRET_KEY it returns a preview message.
 */
export async function createBookCheckout(
  input: BookPurchaseInput,
  secretKey: string | undefined,
): Promise<BookCheckoutResult> {
  const { data: book, error } = await supabase
    .from("cms_books")
    .select("title, price")
    .eq("slug", input.slug)
    .maybeSingle();
  if (error || !book) return { url: null, message: "We couldn't find that book. Refresh the page and try again." };

  const cents = priceToCents(String(book.price));
  if (!cents) return { url: null, message: `${book.title} isn't available from the church bookstore yet.` };

  if (!secretKey) {
    return {
      url: null,
      message: `Online payment isn't connected yet. ${input.quantity} × ${book.title} (${book.price} each) would go to secure checkout here.`,
    };
  }

  const body = new URLSearchParams();
  body.set("mode", "payment");
  body.set("success_url", `${input.origin}/books?order=success`);
  body.set("cancel_url", `${input.origin}/books?order=cancelled`);
  body.set("line_items[0][quantity]", String(input.quantity));
  body.set("line_items[0][price_data][currency]", "usd");
  body.set("line_items[0][price_data][unit_amount]", String(cents));
  body.set("line_items[0][price_data][product_data][name]", `${book.title} — FLC USA Bookstore`);
  body.set("metadata[book]", input.slug);
  body.set("metadata[delivery]", input.delivery === "ship" ? "Ship to buyer" : "Pick up at church");
  body.set("phone_number_collection[enabled]", "true");
  if (input.delivery === "ship") body.set("shipping_address_collection[allowed_countries][0]", "US");
  if (input.email) body.set("customer_email", input.email);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });
  const json = (await res.json()) as { url?: string; error?: { message?: string } };
  if (!res.ok || !json.url) {
    return { url: null, message: json.error?.message ?? "We could not start checkout. Please try again." };
  }
  return { url: json.url, message: "Redirecting to secure checkout…" };
}
