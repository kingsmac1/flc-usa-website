import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/images/flcusa-logo.png";
import { SITE } from "@/data/site";
import { DOCK_ITEMS, SECTION_META } from "./nav";
import { EASE, NavList, ProfileCard, SURFACE, type DashboardUser } from "./DashboardSidebar";
import type { DashboardSection } from "./shared";

/**
 * Small screens: a floating dock with the four busiest sections, and a
 * "More" drawer holding the full grouped menu.
 */
export function DashboardMobileNav({
  isPastor,
  activeSection,
  user,
  onSignOut,
}: {
  isPastor: boolean;
  activeSection: DashboardSection;
  user: DashboardUser;
  onSignOut: () => void;
}) {
  const [drawer, setDrawer] = useState(false);
  const inDock = DOCK_ITEMS.includes(activeSection);

  return (
    <>
      <AnimatePresence>
        {drawer ? (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawer(false)}
              className="fixed inset-0 z-50 bg-deep/50 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: "-105%" }}
              animate={{ x: 0 }}
              exit={{ x: "-105%" }}
              transition={{ duration: 0.4, ease: EASE }}
              aria-label="Dashboard menu"
              className={`fixed bottom-2 left-2 top-2 z-50 flex w-[18rem] max-w-[85vw] flex-col overflow-hidden rounded-[2rem] lg:hidden ${SURFACE}`}
            >
              <div className="flex items-center justify-between px-5 py-5">
                <Link to="/" className="flex items-center gap-3" aria-label={`${SITE.name} website`}>
                  <span className="grid size-10 place-items-center rounded-2xl bg-white/95 p-1">
                    <img src={logo} alt="" className="size-full object-contain" />
                  </span>
                  <span className="font-display text-base font-bold">{SITE.short}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setDrawer(false)}
                  aria-label="Close menu"
                  className="rounded-full p-1.5 text-deep-foreground/60 hover:bg-deep-foreground/10"
                >
                  <X className="size-[18px]" aria-hidden="true" />
                </button>
              </div>
              <div className="flex min-h-0 flex-1 flex-col">
                <NavList
                  isPastor={isPastor}
                  activeSection={activeSection}
                  compact={false}
                  pillId="dash-pill-drawer"
                  onNavigate={() => setDrawer(false)}
                />
              </div>
              <ProfileCard user={user} compact={false} onSignOut={onSignOut} />
            </motion.aside>
          </>
        ) : null}
      </AnimatePresence>

      <nav
        aria-label="Dashboard quick links"
        className={`fixed bottom-4 left-4 right-4 z-40 flex items-center justify-around rounded-full px-2 py-2 shadow-2xl lg:hidden ${SURFACE}`}
      >
        {DOCK_ITEMS.map((id) => {
          const meta = SECTION_META[id];
          const Icon = meta.icon;
          const on = activeSection === id;
          return (
            <Link
              key={id}
              to="/dashboard"
              search={{ section: id }}
              aria-label={meta.label}
              aria-current={on ? "page" : undefined}
              className={"relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] " + (on ? "font-semibold text-deep" : "text-deep-foreground/65")}
            >
              {on ? (
                <motion.span layoutId="dock-pill" className="absolute inset-0 rounded-full bg-cream" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              ) : null}
              <Icon className="relative size-[19px]" aria-hidden="true" />
              <span className="relative">{meta.short ?? meta.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawer(true)}
          aria-label="More sections"
          aria-expanded={drawer}
          className={"relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] " + (!inDock ? "font-semibold text-deep" : "text-deep-foreground/65")}
        >
          {!inDock ? <span className="absolute inset-0 rounded-full bg-cream" /> : null}
          <Menu className="relative size-[19px]" aria-hidden="true" />
          <span className="relative">More</span>
        </button>
      </nav>
    </>
  );
}
