import CookieConsent from "@/components/CookieConsent";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuthProvider, useAuth } from "@/lib/auth";
import { ContentProvider, fetchSiteContent } from "@/lib/content";
import { Preloader } from "@/components/site/Preloader";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SmoothScroll } from "@/components/site/motion";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  // Website content saved from the dashboard CMS; re-read on navigation so edits show up.
  loader: () => fetchSiteContent(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: "Fountain of Life Church USA | Faith, Worship & Purpose",
      },
      {
        name: "description",
        content:
          "Fountain of Life Church USA guides men and women to discover purpose, inheritance and destiny in Christ. Join us in Indianapolis or online.",
      },
      { name: "author", content: "FLCUSA" },
      { name: "publisher", content: "FLCUSA" },
      { name: "generator", content: "FLCUSA" },
      { property: "og:site_name", content: "Fountain of Life Church USA" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@FLC_USA" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isDashboard = pathname === "/dashboard";
  const contentOverrides = Route.useLoaderData();

  return (
    <ContentProvider overrides={contentOverrides ?? {}}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Preloader />
        {!isDashboard ? <SmoothScroll /> : null}
        <div
          className={
            "flex flex-col overflow-x-hidden " + (isDashboard ? "h-dvh overflow-hidden" : "min-h-dvh")
          }
        >
          <HeaderUnlessInDashboard isDashboard={isDashboard} />
          <main className={"flex-1 overflow-x-hidden" + (isDashboard ? " min-h-0 overflow-y-auto" : "")}>
            {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes.
                On /dashboard, this flex-1 + min-h-0 sizes main to the remaining viewport height
                below the header. The signed-in dashboard layout caps itself to that height with
                its own overflow-hidden + internal scroll column (so the sidebar never scrolls) —
                this overflow-y-auto only matters as a fallback for the loading/sign-in/access-
                denied states on short viewports, which aren't height-capped the same way. */}
            <><Outlet /><CookieConsent /></>
          </main>
          {!isDashboard ? <SiteFooter /> : null}
        </div>
      </AuthProvider>
    </QueryClientProvider>
    </ContentProvider>
  );
}
/** Staff inside the dashboard get a full-screen app; everyone else sees the site header. */
function HeaderUnlessInDashboard({ isDashboard }: { isDashboard: boolean }) {
  const { user, isAdmin } = useAuth();
  if (isDashboard && user && isAdmin) return null;
  return <SiteHeader />;
}
