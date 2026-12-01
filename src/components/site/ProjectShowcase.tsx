import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";

import type { ShowcaseItem } from "@/data/profile";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD = 42;

/**
 * Single featured project showcase viewer:
 * displays one WebP image at a time with tabs, thumbnails, short caption,
 * explicit width/height (zero CLS), lazy loading, and mobile touch swipe.
 */
export function ProjectShowcase({
  items,
  eyebrow,
  title,
  hint,
}: {
  items: ShowcaseItem[];
  eyebrow: string;
  title: string;
  hint: string;
}) {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = items.length;
  const active = items[index] ?? items[0];

  const prev = useCallback(() => setIndex((i) => (i - 1 + count) % count), [count]);
  const next = useCallback(() => setIndex((i) => (i + 1) % count), [count]);

  if (!active) return null;

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) >= SWIPE_THRESHOLD) {
      if (dx < 0) next();
      else prev();
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <div className="mt-16 border border-line bg-surface/90 shadow-card" onKeyDown={onKeyDown}>
      {/* Header & category tabs */}
      <div className="border-b border-line px-5 py-5 md:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <p className="eyebrow text-signal">{eyebrow}</p>
            <h3 className="display-md mt-2 truncate">{title}</h3>
          </div>
          <p className="shrink-0 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={title}
          className="-mx-1 mt-5 flex gap-2 overflow-x-auto px-1 pb-1"
        >
          {items.map((item, i) => {
            const selected = i === index;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setIndex(i)}
                className={cn(
                  "shrink-0 border px-3.5 py-2 font-mono text-[0.7rem] uppercase tracking-[0.16em] transition-colors",
                  selected
                    ? "border-signal bg-signal text-signal-foreground glow-signal"
                    : "border-line bg-background/60 text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                )}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single featured WebP image stage — swipeable on touch devices */}
      <div
        className="relative aspect-[16/10] w-full select-none overflow-hidden bg-background sm:aspect-[16/9]"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-25" />
        <img
          key={active.id}
          src={active.src}
          alt={active.title}
          width={active.width}
          height={active.height}
          loading="lazy"
          decoding="async"
          className={cn(
            "h-full w-full animate-rise",
            active.fit === "contain" ? "object-contain p-4 sm:p-8" : "object-cover",
          )}
        />

        <button
          type="button"
          onClick={prev}
          aria-label="Previous project image"
          className="absolute left-3 top-1/2 -translate-y-1/2 border border-line bg-background/80 p-2.5 text-foreground transition-transform hover:scale-105 hover:border-signal md:left-5 md:p-3"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next project image"
          className="absolute right-3 top-1/2 -translate-y-1/2 border border-line bg-background/80 p-2.5 text-foreground transition-transform hover:scale-105 hover:border-signal md:right-5 md:p-3"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Caption & metadata bar */}
      <div className="border-t border-line bg-background/70 px-5 py-6 md:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <p className="eyebrow">
              <span className="text-signal">{active.missionCode}</span> · {active.category}
            </p>
            <h4 className="mt-2 font-display text-3xl font-extrabold uppercase leading-none md:text-4xl">
              {active.title}
            </h4>
            <p className="mt-3 text-foreground/85">{active.caption}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {active.tags.map((tag) => (
                <span
                  key={tag}
                  className="border border-line px-2.5 py-1 font-mono text-[0.65rem] uppercase tracking-[0.16em] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <Link
            to="/missions"
            hash={active.missionCode.toLowerCase()}
            className="inline-flex shrink-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-signal hover:underline"
          >
            Mission details <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Thumbnail strip */}
        <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-4">
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {items.map((item, i) => {
              const selected = i === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`View ${item.title}`}
                  className={cn(
                    "relative h-14 w-24 shrink-0 overflow-hidden border bg-surface transition-opacity",
                    selected ? "border-signal opacity-100 ring-1 ring-signal" : "border-line opacity-55 hover:opacity-90",
                  )}
                >
                  <img
                    src={item.src}
                    alt=""
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>
          <span className="hidden shrink-0 font-mono text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground lg:inline">
            {hint}
          </span>
        </div>
      </div>
    </div>
  );
}