import { AnimatePresence, motion } from "motion/react";
import { ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { SECTION_META } from "./nav";
import type { DashboardSection } from "./shared";

type Props = {
  section: DashboardSection;
  isRefreshing: boolean;
  onRefresh: () => void;
};

/** Sticky page header: today's date, the section title and what it's for. */
export function DashboardTopbar({ section, isRefreshing, onRefresh }: Props) {
  const meta = SECTION_META[section];
  const dateText = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  return (
    <header className="sticky top-0 z-30 flex items-end justify-between gap-4 bg-secondary/85 px-4 pb-4 pt-5 backdrop-blur-md sm:px-6 lg:px-10">
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground" suppressHydrationWarning>
          {dateText}
        </p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.h1
            key={section}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="truncate font-display text-3xl font-black leading-tight lg:text-4xl"
          >
            {meta.title ?? meta.label}
          </motion.h1>
        </AnimatePresence>
        <p className="hidden text-sm text-muted-foreground sm:block">{meta.blurb}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          aria-label="Refresh data"
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-card px-4 text-xs font-semibold shadow-sm transition-shadow hover:shadow disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-accent"
        >
          {isRefreshing ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <RefreshCw className="size-3.5" aria-hidden="true" />}
          <span className="hidden sm:inline">Refresh</span>
        </button>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden min-h-10 items-center gap-2 rounded-full bg-card px-4 text-xs font-semibold shadow-sm transition-shadow hover:shadow focus-visible:outline-2 focus-visible:outline-accent sm:inline-flex"
        >
          View website
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
