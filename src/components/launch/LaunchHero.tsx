import { ClientOnly, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { media, profile, siteCopy } from "@/data/profile";
import {
  PHASE_SWITCH,
  launchState,
  smooth,
  windowOpacity,
} from "./timeline";

const LaunchCanvas = lazy(() => import("./LaunchCanvas"));

const captions = [
  { from: 0.5, to: 0.66, title: "Flight hardware design", body: "Nozzles, injectors, pyro valves, fins, airframes and fuel grains — production-ready drawings with tolerances and material callouts." },
  { from: 0.7, to: 0.85, title: "Manufacturing & prototyping", body: "Mechanical drawings to aerospace standards and DFM assessments before manufacturing release." },
];

function Fallback() {
  return (
    <div className="absolute inset-0">
      <img src={media.liftoffPoster} alt="" className="h-full w-full object-cover opacity-60" />
    </div>
  );
}

export function LaunchHero() {
  const section = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Pause WebGL + scroll animation when section is off-screen, tab is hidden, or reduced motion is preferred
  useEffect(() => {
    const el = section.current;
    const observer =
      el && typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry) setInView(entry.isIntersecting);
            },
            { threshold: 0.01 },
          )
        : null;
    if (observer && el) observer.observe(el);

    const onVisibility = () => setTabVisible(!document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    const mql = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReducedMotion(mql?.matches ?? false);
    onMotion();
    mql?.addEventListener("change", onMotion);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mql?.removeEventListener("change", onMotion);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      if (document.hidden) return;
      const el = section.current;
      if (!el) return;
      const total = el.offsetHeight - window.innerHeight;
      const prog = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / Math.max(total, 1)));
      launchState.progress = prog;
      setP(prog);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const introOpacity = 1 - smooth(0.02, 0.07, p);
  const haze = smooth(PHASE_SWITCH - 0.07, PHASE_SWITCH, p) * (1 - smooth(PHASE_SWITCH, PHASE_SWITCH + 0.06, p));
  const finale = smooth(0.88, 0.93, p);
  const hero = siteCopy.hero;

  return (
    <section ref={section} className="relative h-[700vh] bg-background" aria-label="Scroll to launch the space shuttle">
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <ClientOnly fallback={<Fallback />}>
          <Suspense fallback={<Fallback />}>
            <LaunchCanvas active={inView && tabVisible} reducedMotion={reducedMotion} />
          </Suspense>
        </ClientOnly>

        {/* cloud punch-through between atmosphere and orbit */}
        <div className="pointer-events-none absolute inset-0 bg-haze" style={{ opacity: haze, transform: `scale(${1 + haze})` }} />

        {/* Intro */}
        <div
          className="pointer-events-none absolute inset-0 flex items-end bg-scrim-side"
          style={{ opacity: introOpacity }}
        >
          <div
            className="mx-auto w-full max-w-[1440px] px-5 pb-28 md:px-10 md:pb-28"
            style={{ pointerEvents: introOpacity > 0.5 ? "auto" : "none" }}
          >
            <p className="eyebrow animate-rise flex items-center gap-2 text-foreground/80">
              <span className="animate-blink inline-block h-2 w-2 rounded-full bg-signal" />
              {hero.statusPrefix} {profile.company}
            </p>
            <h1 className="display-xl animate-rise mt-4 max-w-4xl [animation-delay:120ms]">
              Harirajan <span className="text-signal">M</span>
            </h1>
            <p className="animate-rise mt-5 max-w-xl text-lg text-foreground/85 [animation-delay:240ms] md:text-xl">
              {hero.tagline}
            </p>
            <div className="animate-rise mt-8 flex flex-wrap gap-3 [animation-delay:360ms]">
              <Button asChild variant="signal" size="xl" className="glow-signal">
                <Link to="/missions">{hero.primaryCta}</Link>
              </Button>
              <Button asChild variant="frame" size="xl">
                <Link to="/media">{hero.secondaryCta}</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div
          className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex [@media(max-height:760px)]:hidden!"
          style={{ opacity: introOpacity }}
        >
          <span className="eyebrow text-foreground/80">{hero.scrollCue}</span>
          <span className="relative h-12 w-px overflow-hidden bg-foreground/20">
            <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-foreground" />
          </span>
        </div>

        {/* Stage captions */}
        {captions.map((c) => {
          const o = windowOpacity(p, c.from, c.to);
          if (o <= 0.001) return null;
          return (
            <div
              key={c.title}
              className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end px-5 pb-10 md:inset-x-auto md:inset-y-0 md:left-0 md:items-center md:px-10 md:pb-0"
              style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}
            >
              <div className="max-w-md border-l-2 border-signal bg-background/80 py-5 pl-5 pr-6 md:bg-background/60 md:backdrop-blur-sm">
                <h2 className="display-md">{c.title}</h2>
                <p className="mt-3 text-foreground/85">{c.body}</p>
              </div>
            </div>
          );
        })}

        {/* Finale */}
        <div
          className="absolute inset-x-0 top-24 px-5 md:top-32 md:px-10"
          style={{ opacity: finale, pointerEvents: finale > 0.5 ? "auto" : "none" }}
        >
          <div>
            <p className="eyebrow text-signal">{hero.finaleEyebrow}</p>
            <h2 className="display-lg mt-3 max-w-xl">{hero.finaleTitle}</h2>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="signal" size="xl" className="glow-signal">
                <Link to="/contact">{hero.finaleCta}</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-scrim" style={{ opacity: smooth(0.95, 1, p) }} />
      </div>
    </section>
  );
}
