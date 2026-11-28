import { createFileRoute, redirect } from "@tanstack/react-router";

/** Events were renamed to Programs — keep old links and shares working. */
export const Route = createFileRoute("/events/")({
  beforeLoad: () => {
    throw redirect({ to: "/programs", statusCode: 301 });
  },
});
