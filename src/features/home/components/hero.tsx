"use client";

import { ArrowDownRight } from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

import { SplitWords } from "@/components/animations/split-words";
import { WobblyButton } from "@/components/ui/wobbly-button";
import { siteConfig } from "@/config/site";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { onPreloaderExit } from "@/lib/preloader";
import { cn } from "@/lib/utils";

import { heroGridImages } from "./assets";
import styles from "./hero.module.css";

type MediaConditions = {
  isDesktop: boolean;
  reduceMotion: boolean;
};

/**
 * Scale of the grid once zoomed out (see .galleryAnchor in the CSS).
 * --k in hero.module.css is 1 / this value: keep them in sync.
 * The center tile is larger than the side photos (--center in the CSS), so
 * at 0.35 the board nearly fills the screen on desktop.
 */
const GRID_FINAL_SCALE = { desktop: 0.35, mobile: 0.62 } as const;

/**
 * Scroll choreography, modeled on the reference video. One timeline, measured
 * in viewport heights of scroll (1 = one screen); phases overlap so the
 * motion never stops.
 *
 *   0.0 ─ 3.2  wordmark rises from the bottom and shrinks steadily into the
 *              header logo (it sits beside the text mid-way, like the reference)
 *   0.05 ─ 0.6 bottom-right title blurs out
 *   0.0 ─ 2.6  grid zooms out from the illustration
 *   0.6 ─ 1.8  the center tile turns almost fully dark behind the text, and
 *              the side photos dim slightly so the text stands out
 *   1.0 ─ 2.6  about text fades in word by word, in step with the scroll
 *   2.4 ─ 2.8  button appears
 *   3.2 ─ 4.2  next section slides up over the hero; the hero rises slower
 *              behind it, darkens, and the about text fades back
 */
const TIMELINE = {
  logoEnd: 3.2,
  titleStart: 0.05,
  titleEnd: 0.6,
  zoomEnd: 2.6,
  centerDimStart: 0.6,
  centerDimEnd: 1.8,
  wordsStart: 1.0,
  wordsEnd: 2.6,
  ctaStart: 2.4,
  coverStart: 3.2,
} as const;
const TIMELINE_TOTAL = TIMELINE.coverStart + 1;

/** Darkness behind the about text: center tile, the side photos, and the cover. */
const DARKNESS = { center: 0.94, sides: 0.6, cover: 0.75 } as const;

/**
 * Scroll (in viewports) each single word takes to appear. Longer than the gap
 * between words, so several words are mid-reveal at once: a soft wave.
 */
const WORD_DURATION = 0.5;

/**
 * First reveal, as the preloader's curtain lifts (see src/lib/preloader.ts):
 * the wordmark lines and the title rise and fade in, like the reference.
 */
const INTRO = {
  y: 28,
  duration: 0.8,
  stagger: 0.08,
  titleDelay: 0.15,
  ease: "power3.out",
} as const;

const TITLE = { muted: "No act of", rest: " kindness is ever too small." };

// Placeholder copy — replace with the organization's own words.
const ABOUT_SEGMENTS = [
  { text: "Every child", className: styles.highlight },
  { text: "deserves a place to belong, a reason to smile, and a future to believe in. " },
  {
    text: "At Sano Sansar",
    className: styles.highlight,
  },
  {
    text: "we are building that little world together.",
  },
];

export function Hero() {
  const rootRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // First reveal, once the preloader lifts. Separate from the scroll timeline
  // (which matchMedia rebuilds on resize), so it plays only once. It animates
  // the inner elements, so it never fights the scroll tweens.
  useGSAP(
    (_context, contextSafe) => {
      const select = gsap.utils.selector(rootRef);
      const lines = select<HTMLElement>("[data-hero-logo-line]");
      const titleInner = select<HTMLElement>("[data-hero-title-inner]");
      if (!contextSafe || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.set(lines, { autoAlpha: 0, y: INTRO.y });
      gsap.set(titleInner, { autoAlpha: 0, y: INTRO.y });

      const reveal = contextSafe((delay: number) => {
        gsap
          .timeline({ delay, defaults: { duration: INTRO.duration, ease: INTRO.ease } })
          .to(lines, { autoAlpha: 1, y: 0, stagger: INTRO.stagger }, 0)
          .to(titleInner, { autoAlpha: 1, y: 0 }, INTRO.titleDelay);
      });

      return onPreloaderExit(reveal);
    },
    { scope: rootRef },
  );

  useGSAP(
    () => {
      const section = sectionRef.current;
      const select = gsap.utils.selector(rootRef);
      const q = (selector: string) => select<HTMLElement>(selector)[0];

      const stage = q("[data-hero-stage]");
      const gallery = q("[data-hero-gallery]");
      const centerTile = q("[data-hero-center-tile]");
      const centerDim = q("[data-hero-center-dim]");
      const logo = q("[data-hero-logo]");
      const title = q("[data-hero-title]");
      const dim = q("[data-hero-dim]");
      const aboutText = q("[data-hero-about-text]");
      const cta = q("[data-hero-cta]");
      const sideImages = select<HTMLElement>("[data-hero-side-image]");
      const sideDims = select<HTMLElement>("[data-hero-side-dim]");
      const words = select<HTMLElement>("[data-split-word]");

      if (!section || !stage || !gallery || !centerTile || !centerDim || !logo) return;
      if (!title || !dim || !aboutText || !cta) return;

      const media = gsap.matchMedia();

      // matchMedia re-runs (and reverts) this setup whenever a condition
      // changes, including the reduced-motion preference.
      media.add(
        {
          // matchMedia only runs the setup when at least one condition
          // matches, so phones need their own condition (isMobile).
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767.98px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as MediaConditions;
          const gridFinalScale = isDesktop ? GRID_FINAL_SCALE.desktop : GRID_FINAL_SCALE.mobile;
          // On phones the about text fills the screen width, so the wordmark
          // must reach the header before the text appears instead of
          // travelling through it.
          const logoEnd = isDesktop ? TIMELINE.logoEnd : TIMELINE.wordsStart;

          // Scale at which the inside of the center tile exactly covers the
          // visible hero (the stage, 100dvh; ≈ 1, it only absorbs the grid
          // gaps). clientWidth excludes the sketch border, so the border
          // starts just off screen.
          const getInitialGalleryScale = () =>
            Math.max(
              stage.clientWidth / centerTile.clientWidth,
              stage.clientHeight / centerTile.clientHeight,
            );

          // Size of the small header logo at the end of the hero.
          const getFinalLogoScale = () => {
            const targetWidth = isDesktop ? 96 : 72;
            return logo.offsetWidth > 0 ? targetWidth / logo.offsetWidth : 0.15;
          };

          // Start the large logo resting on the bottom edge of the visible
          // hero (the stage is 100dvh: above the phone's browser bars).
          const getInitialLogoY = () => {
            const topOffset = isDesktop ? 20 : 18;
            const bottomOffset = isDesktop ? 4 : 12;
            return stage.clientHeight - topOffset - logo.offsetHeight - bottomOffset;
          };

          // Blur + mix-blend-mode on the title flickers on phone GPUs, so
          // phones only fade and shrink it.
          const titleFrom = isDesktop
            ? { autoAlpha: 1, scale: 1, filter: "blur(0px)" }
            : { autoAlpha: 1, scale: 1 };
          const titleTo = isDesktop
            ? { autoAlpha: 0, scale: 0.6, filter: "blur(10px)" }
            : { autoAlpha: 0, scale: 0.6 };

          gsap.set(logo, { transformOrigin: "top left" });

          // The wordmark is measured, so wait for the hand-written font
          // before showing it, then re-measure everything once.
          let active = true;
          const revealLogo = () => {
            if (!active) return;
            ScrollTrigger.refresh();
            gsap.to(logo, { autoAlpha: 1, duration: 0.5, ease: "power1.out" });
          };
          void document.fonts.ready.then(revealLogo);

          if (reduceMotion) {
            // Static end state: zoomed-out grid, dark center, about text visible.
            gsap.set(gallery, { scale: gridFinalScale });
            gsap.set(logo, { x: 0, y: 0, scale: getFinalLogoScale() });
            gsap.set(centerDim, { opacity: DARKNESS.center });
            gsap.set(sideDims, { opacity: DARKNESS.sides });
            gsap.set(title, { autoAlpha: 0 });
            gsap.set([...words, cta], { autoAlpha: 1 });
            return () => {
              active = false;
            };
          }

          // The next section only overlaps the hero once the pin (and its
          // scroll space) exists. Before this, e.g. while the page loads, the
          // sections stack normally, so the next one never covers the hero.
          const root = document.documentElement;
          root.dataset.heroPinned = "";

          gsap
            .timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: section,
                start: "top top",
                // 1 timeline second = 1 viewport height of scroll.
                end: () => `+=${section.clientHeight * TIMELINE_TOTAL}`,
                // Lenis already smooths the scroll, so keep scrub lag short.
                scrub: 0.6,
                pin: true,
                invalidateOnRefresh: true,
              },
            })
            // The large "Sano Sansar" wordmark travels with the whole intro:
            // linear, so it rises and shrinks at a steady pace and only becomes
            // the small header logo when the next section arrives.
            // fromTo + function values: recalculated on every refresh (resize).
            .fromTo(
              logo,
              { y: getInitialLogoY, scale: 1 },
              { y: 0, scale: getFinalLogoScale, duration: logoEnd },
              0,
            )
            .fromTo(
              title,
              titleFrom,
              { ...titleTo, duration: TIMELINE.titleEnd - TIMELINE.titleStart },
              TIMELINE.titleStart,
            )
            // Zoom out from the illustration. force3D keeps the gallery on one
            // GPU layer the whole time, which avoids jitter.
            .fromTo(
              gallery,
              { scale: getInitialGalleryScale, force3D: true },
              {
                scale: gridFinalScale,
                duration: TIMELINE.zoomEnd,
                ease: "power1.inOut",
                force3D: true,
              },
              0,
            )
            .fromTo(
              sideImages,
              { scale: 1.25, force3D: true },
              { scale: 1, duration: TIMELINE.zoomEnd, ease: "power1.inOut", force3D: true },
              0,
            )
            // The center tile turns almost fully dark behind the text, and the
            // side photos dim slightly so the text stands out.
            .fromTo(
              centerDim,
              { opacity: 0 },
              {
                opacity: DARKNESS.center,
                duration: TIMELINE.centerDimEnd - TIMELINE.centerDimStart,
              },
              TIMELINE.centerDimStart,
            )
            // Only the photos dim, so the paper around them stays light.
            .fromTo(
              sideDims,
              { opacity: 0 },
              {
                opacity: DARKNESS.sides,
                duration: TIMELINE.centerDimEnd - TIMELINE.centerDimStart,
              },
              TIMELINE.centerDimStart,
            )
            // Words fade in from invisible to white, one after another.
            .fromTo(
              words,
              { autoAlpha: 0, filter: "blur(4px)" },
              {
                autoAlpha: 1,
                filter: "blur(0px)",
                duration: WORD_DURATION,
                stagger: { amount: TIMELINE.wordsEnd - TIMELINE.wordsStart - WORD_DURATION },
              },
              TIMELINE.wordsStart,
            )
            .fromTo(
              cta,
              { autoAlpha: 0, y: 16 },
              { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" },
              TIMELINE.ctaStart,
            )
            // Cover: the next section scrolls up at full speed while the hero
            // rises more slowly behind it (parallax), darkens, and the about
            // text fades back.
            .to(stage, { yPercent: -30, duration: 1 }, TIMELINE.coverStart)
            .fromTo(
              dim,
              { opacity: 0 },
              { opacity: DARKNESS.cover, duration: 1 },
              TIMELINE.coverStart,
            )
            .to(aboutText, { opacity: 0.45, duration: 0.6 }, TIMELINE.coverStart)
            // Pad the timeline to exactly TIMELINE_TOTAL so 1s = 1 viewport.
            .set({}, {}, TIMELINE_TOTAL);

          return () => {
            active = false;
            delete root.dataset.heroPinned;
          };
        },
      );

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={styles.root}>
      {/* One element: giant hero wordmark → small fixed header logo. */}
      <a
        data-hero-logo
        href="#home"
        aria-label={`${siteConfig.name} — back to top`}
        className={styles.logoPosition}
      >
        <span className={styles.logoClip}>
          <span className={cn(styles.logo, styles.displayFont)}>
            <span data-hero-logo-line className={styles.logoLine}>
              Sano
            </span>
            <span data-hero-logo-line className={styles.logoLine}>
              Sansar
            </span>
          </span>
        </span>
      </a>

      <section ref={sectionRef} id="home" aria-label="Introduction" className={styles.heroSection}>
        <div data-hero-stage className={styles.stage}>
          <div className={styles.galleryAnchor}>
            <div data-hero-gallery className={styles.gallery}>
              {heroGridImages.map((image) =>
                image.isMain ? (
                  <div key={image.id} className={styles.centerWrap}>
                    <span className={styles.tape} aria-hidden="true" />
                    <div data-hero-center-tile className={styles.centerTile}>
                      {/* Contained, never cropped: the whole illustration stays visible. */}
                      <Image
                        fill
                        preload
                        quality={90}
                        src={image.src}
                        alt={image.alt}
                        sizes="(min-width: 768px) 125vw, 115vw"
                        className={styles.centerImage}
                        draggable={false}
                      />
                      <div data-hero-center-dim className={styles.centerDim} aria-hidden="true" />
                    </div>
                  </div>
                ) : (
                  <div key={image.id} className={styles.tile}>
                    <span className={styles.tape} aria-hidden="true" />
                    <div className={styles.tileFrame}>
                      <Image
                        data-hero-side-image
                        fill
                        src={image.src}
                        alt={image.alt}
                        sizes="(min-width: 768px) 60vw, 70vw"
                        className={styles.tileImage}
                        draggable={false}
                      />
                      <div className={styles.tileShade} />
                      <div data-hero-side-dim className={styles.tileDim} aria-hidden="true" />
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>

          <div data-hero-dim className={styles.dim} aria-hidden="true" />

          {/* Shown on first paint, next to the large wordmark. */}
          <h1 data-hero-title className={styles.title}>
            <span data-hero-title-inner className={styles.titleInner}>
              <span className={styles.titleMuted}>{TITLE.muted}</span> {TITLE.rest}
            </span>
          </h1>

          {/* Revealed on the darkened center tile as the visitor scrolls. */}
          <div className={styles.about}>
            <p data-hero-about-text className={styles.aboutText}>
              <SplitWords segments={ABOUT_SEGMENTS} />
            </p>
            <div data-hero-cta className={styles.cta}>
              <WobblyButton href="#about" variant="ink">
                <span>About us</span>
                <ArrowDownRight aria-hidden="true" className="size-5" />
              </WobblyButton>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
