import { Link, createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Lock, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AuthForm } from "@/components/site/AuthForm";
import { PillButton, Section } from "@/components/site/ui";
import { DashboardBody } from "@/components/dashboard/DashboardBody";
import { DashboardSidebar, type DashboardUser } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopbar } from "@/components/dashboard/DashboardTopbar";
import { DashboardMobileNav } from "@/components/dashboard/DashboardMobileNav";
import {
  DASHBOARD_SECTIONS,
  DEFAULT_DASHBOARD_SECTION,
  QUERY_KEYS,
  type DashboardSection,
} from "@/components/dashboard/shared";

const title = "Dashboard | Fountain of Life Church USA";
const description = "Internal admin dashboard for Fountain of Life Church USA staff.";

// `section` is typed optional here (even though a value is always read with
// a fallback below) so a plain `<Link to="/dashboard">` elsewhere in the
// app — e.g. the site header's nav — doesn't have to specify one.
type DashboardSearch = { section?: DashboardSection };

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): DashboardSearch => {
    const raw = typeof search["section"] === "string" ? search["section"] : "";
    const section = (DASHBOARD_SECTIONS as readonly string[]).includes(raw)
      ? (raw as DashboardSection)
      : undefined;
    return section ? { section } : {};
  },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "noindex,nofollow" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/dashboard" },
    ],
    links: [{ rel: "canonical", href: "/dashboard" }],
  }),
  component: DashboardPage,
});

export function DashboardPage() {
  const { user, loading, isAdmin, isPastor, signOut } = useAuth();
  const queryClient = useQueryClient();
  const { section = DEFAULT_DASHBOARD_SECTION } = Route.useSearch();

  if (loading || !isSupabaseConfigured) {
    return (
      <Section tone="cream" className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2 className="size-8 animate-spin text-accent" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            {loading ? "Checking your access…" : "Supabase is not configured."}
          </p>
        </div>
      </Section>
    );
  }

  if (!user) {
    // Not signed in at all — show login form
    return (
      <Section tone="cream" className="flex min-h-[60vh] items-center justify-center">
        <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-10 text-center">
          <h2 className="mb-4 font-display text-2xl font-bold">Staff & Pastor Login</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            This area is restricted to church staff. Please sign in below.
          </p>
          <AuthForm onSuccess={() => {
            // onSuccess triggers a re-render; useAuth() updates reactively,
            // so if the new role qualifies as isAdmin the dashboard will show automatically.
          }} />
        </div>
      </Section>
    );
  }

  if (!isAdmin) {
    // Signed in but wrong role — show clear rejection message
    return (
      <Section tone="cream" className="flex min-h-[60vh] items-center justify-center">
        <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-10 text-center">
          <div className="mx-auto grid size-14 place-items-center rounded-full border border-destructive/40 bg-destructive/10 text-destructive">
            <Lock className="size-7" aria-hidden="true" />
          </div>
          <h2 className="mt-5 font-display text-2xl font-bold">You don't have access to this page</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The dashboard is for church staff only. If you believe you should have access, reach out to an administrator.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-primary/30 bg-transparent px-5 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary"
            >
              Back to the site
            </Link>
            <PillButton type="button" variant="primary" onClick={() => void signOut()}>
              Sign out
            </PillButton>
          </div>
        </div>
      </Section>
    );
  }

  const invalidateAll = () => {
    Object.values(QUERY_KEYS).forEach((key) => {
      queryClient.invalidateQueries({ queryKey: key });
    });
  };

  // Any query currently fetching? Used to spin the refresh button.
  const isRefreshing = queryClient.isFetching() > 0;

  const dashboardUser = {
    name: (user.user_metadata?.["full_name"] as string | undefined) ?? user.email ?? "Signed in",
    role: isPastor ? "Pastor" : "Admin",
    email: user.email ?? "",
  };

  return (
    <DashboardShell
      section={section}
      isPastor={isPastor}
      user={dashboardUser}
      onSignOut={() => void signOut()}
      isRefreshing={isRefreshing}
      onRefresh={invalidateAll}
    />
  );
}

const COLLAPSED_KEY = "flc_dash_collapsed";

/** Signed-in layout: floating sidebar (desktop) or dock + drawer (mobile), sticky header, content. */
function DashboardShell({
  section,
  isPastor,
  user,
  onSignOut,
  isRefreshing,
  onRefresh,
}: {
  section: DashboardSection;
  isPastor: boolean;
  user: DashboardUser;
  onSignOut: () => void;
  isRefreshing: boolean;
  onRefresh: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      /* storage blocked — start expanded */
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSED_KEY, c ? "0" : "1");
      } catch {
        /* storage blocked — the toggle still works for this visit */
      }
      return !c;
    });
  };

  return (
    <div className="min-h-full bg-secondary text-foreground">
      <DashboardSidebar
        isPastor={isPastor}
        activeSection={section}
        collapsed={collapsed}
        onToggleCollapsed={toggleCollapsed}
        user={user}
        onSignOut={onSignOut}
      />
      <DashboardMobileNav isPastor={isPastor} activeSection={section} user={user} onSignOut={onSignOut} />
      <div className={"min-w-0 transition-[padding] duration-[400ms] " + (collapsed ? "lg:pl-[108px]" : "lg:pl-[296px]")}>
        <DashboardTopbar section={section} isRefreshing={isRefreshing} onRefresh={onRefresh} />
        <main className="min-w-0 px-4 pb-32 pt-2 sm:px-6 lg:px-10 lg:pb-12">
          <DashboardBody section={section} />
        </main>
      </div>
    </div>
  );
}
