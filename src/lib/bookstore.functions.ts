import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createBookCheckout } from "./bookstore.server";

/** Starts a church bookstore checkout. Uses the same STRIPE_SECRET_KEY as giving. */
export const startBookPurchase = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        slug: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
        delivery: z.enum(["pickup", "ship"]),
        email: z.string().email().optional(),
        origin: z.string().url(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => createBookCheckout(data, process.env["STRIPE_SECRET_KEY"]));
