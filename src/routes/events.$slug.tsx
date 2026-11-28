import { createFileRoute, redirect } from "@tanstack/react-router";

/** Events were renamed to Programs — keep old links and shares working. */
export const Route = createFileRoute("/events/$slug")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/programs/$slug", params: { slug: params.slug }, statusCode: 301 });
  },
});
