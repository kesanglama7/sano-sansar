"use client";

import { useEffect, useRef, useState } from "react";

import { preloaderGreetings } from "@/config/preloader";
import { gsap, useGSAP } from "@/lib/gsap";
import { PRELOADER_EASE, PRELOADER_EXIT_EVENT, PRELOADER_TIMING as T } from "@/lib/preloader";
import { cn } from "@/lib/utils";
import { useLenis } from "@/providers/smooth-scroll-provider";

/*
 * The curtain's bottom edge, drawn below it. viewBox is 1000 × 100 and
 * stretched to the screen width, so it needs no window measurements.
 * Bulged: the control point sits below the box (curve depth = svg height).
 * Flat: on the top edge, so the shape has no area and disappears.
 */
const CURVE_BULGED = "M0 0 L1000 0 Q500 200 0 0 Z";
const CURVE_FLAT = "M0 0 L1000 0 Q500 0 0 0 Z";

/** Seconds since the first paint, i.e. since the first greeting began fading in (CSS). */
function secondsSinceFirstPaint() {
  const [paint] = performance.getEntriesByName("first-contentful-paint");
  return paint ? Math.max(0, (performance.now() - paint.startTime) / 1000) : 0;
}

/**
 * Resolves once the page is worth showing: the window has loaded (the hero's
 * preloaded images included) and the heading font has every greeting's
 * glyphs. Capped by PRELOADER_TIMING.maxWait so a slow image never blocks.
 */
function waitForPage(label: HTMLElement) {
  const pageLoaded =
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((resolve) =>
          window.addEventListener("load", () => resolve(), { once: true }),
        );

  const { fontWeight, fontFamily } = getComputedStyle(label);
  const fontsLoaded = Promise.all(
    preloaderGreetings.map(({ text }) =>
      document.fonts.load(`${fontWeight} 1em ${fontFamily}`, text).catch(() => undefined),
    ),
  ).then(() => document.fonts.ready);

  const timeout = new Promise<void>((resolve) => setTimeout(resolve, T.maxWait * 1000));

  return Promise.race([Promise.all([pageLoaded, fontsLoaded]), timeout]);
}

/**
 * Page preloader, modeled on design-reference/preloader.webm: greetings in
 * several languages on a dark curtain, which then slides up with a curved
 * bottom edge to reveal the page (sections sync through onPreloaderExit).
 *
 * Rendered on the server, so it covers the page from the first paint while
 * the hero's fonts and images load. Shown once per full page load (it lives
 * in the root layout), then removed. Scrolling is locked while it is shown
 * (CSS in globals.css, plus Lenis). Timing: PRELOADER_TIMING.
 */
export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const lenis = useLenis();

  // Lenis keeps its own scroll position: pause it while the curtain is down.
  useEffect(() => {
    if (done || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [done, lenis]);

  useGSAP(
    () => {
      const root = rootRef.current;
      const select = gsap.utils.selector(rootRef);
      const curtain = select<HTMLElement>("[data-preloader-curtain]")[0];
      const curve = select<SVGPathElement>("[data-preloader-curve]")[0];
      const label = select<HTMLElement>("[data-preloader-label]")[0];
      const words = select<HTMLElement>("[data-preloader-word]");
      if (!root || !curtain || !curve || !label || !words.length) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pageReady = waitForPage(label);

      const exit = gsap.timeline({
        paused: true,
        defaults: { ease: PRELOADER_EASE },
        onComplete: () => setDone(true),
      });

      exit
        .call(() => {
          root.dataset.state = "exit";
          window.dispatchEvent(new Event(PRELOADER_EXIT_EVENT));
        })
        // Let clicks through as soon as the page shows.
        .set(root, { pointerEvents: "none" }, 0)
        .to(label, { autoAlpha: 0, duration: T.textFadeOut, ease: "power1.out" }, 0);

      if (reduceMotion) {
        exit.to(curtain, { autoAlpha: 0, duration: 0.4, ease: "none" }, 0);
      } else {
        exit
          .to(curtain, { yPercent: -100, duration: T.slideDuration }, T.slideDelay)
          .fromTo(
            curve,
            { attr: { d: CURVE_BULGED } },
            { attr: { d: CURVE_FLAT }, duration: T.curveDuration },
            T.curveDelay,
          );
      }

      // Greetings: the first holds (its fade-in is CSS, so it shows before
      // hydration), the rest flash by, the last stays.
      const intro = gsap.timeline();
      const firstHold = Math.max(0.2, T.firstHold - secondsSinceFirstPaint());

      if (reduceMotion) {
        intro.set({}, {}, 0.4);
      } else {
        words.slice(1).forEach((word, index) => {
          const at = firstHold + index * T.wordInterval;
          intro.set(words[index], { autoAlpha: 0 }, at).set(word, { autoAlpha: 1 }, at);
        });
        intro.set({}, {}, `+=${T.lastHold}`);
      }

      let cancelled = false;
      intro.eventCallback("onComplete", () => {
        void pageReady.then(() => {
          if (!cancelled) exit.play();
        });
      });

      return () => {
        cancelled = true;
      };
    },
    { scope: rootRef },
  );

  if (done) return null;

  return (
    <div
      ref={rootRef}
      data-preloader
      aria-hidden="true"
      // Blocks touches and clicks (and so scrolling) until it lifts.
      className="fixed inset-0 z-200 touch-none"
    >
      {/* lvh: covers the screen even after the browser bars collapse. */}
      <div
        data-preloader-curtain
        className="absolute inset-x-0 top-0 h-lvh bg-night will-change-transform"
      >
        {/* dvh: centered in the area the visitor actually sees. */}
        <div className="grid h-dvh place-items-center px-6">
          <p
            data-preloader-label
            className="grid animate-in font-heading text-[clamp(2rem,1.5rem+2vw,3.25rem)] leading-none text-paper duration-300 ease-out fade-in"
          >
            {/* All greetings share one grid cell: the label never shifts. */}
            {preloaderGreetings.map(({ text, lang }, index) => (
              <span
                key={lang}
                lang={lang}
                data-preloader-word
                className={cn(
                  "col-start-1 row-start-1 flex items-center justify-center gap-[0.35em] py-[0.15em] whitespace-nowrap",
                  index > 0 && "invisible",
                )}
              >
                <span className="size-[0.22em] shrink-0 rounded-full bg-marker" />
                {text}
              </span>
            ))}
          </p>
        </div>

        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          className="absolute top-full left-0 h-[clamp(5rem,13vw,9.5rem)] w-full fill-night"
        >
          <path data-preloader-curve d={CURVE_BULGED} />
        </svg>
      </div>
    </div>
  );
}
