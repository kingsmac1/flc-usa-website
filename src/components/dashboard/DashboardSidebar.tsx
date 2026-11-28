import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import logo from "@/assets/images/flcusa-logo.png";
import { SITE } from "@/data/site";
import { NAV_GROUPS, SECTION_META } from "./nav";
import type { DashboardSection } from "./shared";

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Navy surface shared by the sidebar, the mobile drawer and the dock. */
export const SURFACE =
  "bg-[radial-gradient(120%_70%_at_0%_0%,oklch(0.38_0.11_256)_0%,transparent_60%),linear-gradient(180deg,oklch(0.27_0.085_258)_0%,oklch(0.19_0.06_260)_100%)] text-deep-foreground";

export type DashboardUser = { name: string; role: string; email: string };

export function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/);
  return (((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")) || "?").toUpperCase();
}

/** Grouped section links with a sliding active pill. Used by the sidebar and the mobile drawer. */
export function NavList({
  isPastor,
  activeSection,
  compact,
  pillId,
  onNavigate,
}: {
  isPastor: boolean;
  activeSection: DashboardSection;
  compact: boolean;
  pillId: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Dashboard sections" className="scrollbar-none flex-1 overflow-y-auto overscroll-contain px-3 pb-3">
      {NAV_GROUPS.map((group, gi) => {
        const items = group.items.filter((id) => isPastor || !SECTION_META[id].pastorOnly);
        if (items.length === 0) return null;
        return (
          <div key={group.label ?? gi}>
            {group.label ? (
              compact ? (
                <div aria-hidden="true" className="mx-auto my-3 h-px w-6 bg-deep-foreground/15" />
              ) : (
                <p className="px-4 pb-1.5 pt-5 text-[11px] font-semibold text-deep-foreground/40">{group.label}</p>
              )
            ) : null}
            {items.map((id) => {
              const meta = SECTION_META[id];
              const Icon = meta.icon;
              const on = activeSection === id;
              return (
                <Link
                  key={id}
                  to="/dashboard"
                  search={{ section: id }}
                  onClick={onNavigate}
                  aria-current={on ? "page" : undefined}
                  title={compact ? meta.label : undefined}
                  className={
                    "relative flex w-full items-center gap-3 rounded-2xl py-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent " +
                    (compact ? "justify-center px-0 " : "px-4 ") +
                    (on ? "font-semibold text-deep" : "text-deep-foreground/70 hover:bg-deep-foreground/[0.07] hover:text-deep-foreground")
                  }
                >
                  {on ? (
                    <motion.span
                      layoutId={pillId}
                      className="absolute inset-0 rounded-2xl bg-cream shadow-[0_8px_20px_-8px_rgba(0,0,0,0.55)]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                  <Icon className="relative size-[18px] shrink-0" aria-hidden="true" />
                  {!compact ? <span className="relative truncate">{meta.label}</span> : null}
                  {!compact && on ? <span aria-hidden="true" className="relative ml-auto size-1.5 rounded-full bg-accent" /> : null}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}

export function ProfileCard({ user, compact, onSignOut }: { user: DashboardUser; compact: boolean; onSignOut: () => void }) {
  return (
    <div className={"m-3 flex items-center gap-3 rounded-2xl bg-deep-foreground/[0.07] p-3 " + (compact ? "flex-col" : "")}>
      <div className="grid size-9 shrink-0 place-items-center rounded-full bg-accent font-display text-sm font-bold text-accent-foreground">
        {initialsFor(user.name)}
      </div>
      {!compact ? (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-deep-foreground/55">{user.role}</p>
        </div>
      ) : null}
      <button
        type="button"
        onClick={onSignOut}
        aria-label="Sign out"
        title="Sign out"
        className="rounded-full p-2 text-deep-foreground/60 transition-colors hover:bg-deep-foreground/10 hover:text-deep-foreground focus-visible:outline-2 focus-visible:outline-accent"
      >
        <LogOut className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}

/** Floating, collapsible navy sidebar (desktop). */
export function DashboardSidebar({
  isPastor,
  activeSection,
  collapsed,
  onToggleCollapsed,
  user,
  onSignOut,
}: {
  isPastor: boolean;
  activeSection: DashboardSection;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  user: DashboardUser;
  onSignOut: () => void;
}) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 84 : 272 }}
      transition={{ duration: 0.4, ease: EASE }}
      aria-label="Dashboard navigation"
      className={`fixed bottom-3 left-3 top-3 z-40 hidden flex-col overflow-hidden rounded-[2rem] shadow-[0_30px_60px_-20px_rgba(10,20,50,0.55)] lg:flex ${SURFACE}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-4 bottom-24 select-none font-display text-[10rem] font-black leading-none text-deep-foreground/[0.035]"
      >
        FLC
      </span>
      <div className={"relative flex items-center " + (collapsed ? "flex-col gap-3 py-5" : "justify-between gap-3 px-5 py-5")}>
        <Link to="/" className="flex min-w-0 items-center gap-3" aria-label={`${SITE.name} website`}>
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/95 p-1">
            <img src={logo} alt="" className="size-full object-contain" />
          </span>
          {!collapsed ? (
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold">{SITE.short}</span>
              <span className="block text-xs text-deep-foreground/55">Church dashboard</span>
            </span>
          ) : null}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
          className="rounded-full p-1.5 text-deep-foreground/55 transition-colors hover:bg-deep-foreground/10 hover:text-deep-foreground focus-visible:outline-2 focus-visible:outline-accent"
        >
          {collapsed ? <PanelLeftOpen className="size-[17px]" aria-hidden="true" /> : <PanelLeftClose className="size-[17px]" aria-hidden="true" />}
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 flex-col">
        <NavList isPastor={isPastor} activeSection={activeSection} compact={collapsed} pillId="dash-pill" />
      </div>
      <div className="relative">
        <ProfileCard user={user} compact={collapsed} onSignOut={onSignOut} />
      </div>
    </motion.aside>
  );
}
