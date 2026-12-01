"use client";

import Image from "next/image";
import { useRef } from "react";

import { SplitWords } from "@/components/animations/split-words";
import { siteConfig } from "@/config/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

import { heroGridImages } from "./assets";
import styles from "./hero.module.css";

type MediaConditions = {
  isDesktop: boolean;
  reduceMotion: boolean;
};

/**
 * Scale of the grid once zoomed out (see .galleryAnchor in the CSS).
 * The center tile stays large (it holds the about text) and the side photos
 * frame it. 1/3 would show the full 3 × 3 grid edge to edge.
 */
const GRID_FINAL_SCALE = { desktop: 0.4, mobile: 0.72 } as const;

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
      const words = select<HTMLElement>("[data-split-word]");

      if (!section || !stage || !gallery || !centerTile || !centerDim || !logo) return;
      if (!title || !dim || !aboutText || !cta) return;

      const media = gsap.matchMedia();

      // matchMedia re-runs (and reverts) this setup whenever a condition
      // changes, including the reduced-motion preference.
      media.add(
        {
          isDesktop: "(min-width: 768px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions as MediaConditions;
          const gridFinalScale = isDesktop ? GRID_FINAL_SCALE.desktop : GRID_FINAL_SCALE.mobile;

          // Scale at which the center tile exactly covers the hero (≈ 1, it
          // only absorbs the grid gaps), so the whole illustration is visible.
          const getInitialGalleryScale = () =>
            Math.max(
              section.clientWidth / centerTile.offsetWidth,
              section.clientHeight / centerTile.offsetHeight,
            );

          // Size of the small header logo at the end of the hero.
          const getFinalLogoScale = () => {
            const targetWidth = isDesktop ? 96 : 72;
            return logo.offsetWidth > 0 ? targetWidth / logo.offsetWidth : 0.15;
          };

          // Start the large logo resting on the bottom edge of the hero.
          const getInitialLogoY = () => {
            const topOffset = isDesktop ? 20 : 18;
            const bottomOffset = isDesktop ? 4 : 12;
            return section.clientHeight - topOffset - logo.offsetHeight - bottomOffset;
          };

          gsap.set(logo, { transformOrigin: "top left", autoAlpha: 1 });

          if (reduceMotion) {
            // Static end state: zoomed-out grid, dark center, about text visible.
            gsap.set(gallery, { scale: gridFinalScale });
            gsap.set(logo, { x: 0, y: 0, scale: getFinalLogoScale() });
            gsap.set(centerDim, { opacity: DARKNESS.center });
            gsap.set(dim, { opacity: DARKNESS.sides });
            gsap.set(title, { autoAlpha: 0 });
            gsap.set([...words, cta], { autoAlpha: 1 });
            return;
          }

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
              { y: 0, scale: getFinalLogoScale, duration: TIMELINE.logoEnd },
              0,
            )
            .fromTo(
              title,
              { autoAlpha: 1, scale: 1, filter: "blur(0px)" },
              {
                autoAlpha: 0,
                scale: 0.6,
                filter: "blur(10px)",
                duration: TIMELINE.titleEnd - TIMELINE.titleStart,
              },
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
            .fromTo(
              dim,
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
            .to(dim, { opacity: DARKNESS.cover, duration: 1 }, TIMELINE.coverStart)
            .to(aboutText, { opacity: 0.45, duration: 0.6 }, TIMELINE.coverStart)
            // Pad the timeline to exactly TIMELINE_TOTAL so 1s = 1 viewport.
            .set({}, {}, TIMELINE_TOTAL);
        },
      );

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={styles.root}>
      {/* Temporary menu button; the real header comes in a later phase. */}
      <div className={styles.header}>
        <button type="button" aria-label="Open navigation menu" className={styles.menuButton}>
          <span>Menu</span>
          <span className={styles.menuPlus} aria-hidden="true" />
        </button>
      </div>

      {/* One element: giant hero wordmark → small fixed header logo. */}
      <a
        data-hero-logo
        href="#home"
        aria-label={`${siteConfig.name} — back to top`}
        className={styles.logoPosition}
      >
        <span className={styles.logoClip}>
          <span className={cn(styles.logo, styles.displayFont)}>
            <span className={styles.logoLine}>Sano</span>
            <span className={styles.logoLine}>Sansar</span>
          </span>
        </span>
      </a>

      <section ref={sectionRef} id="home" aria-label="Introduction" className={styles.heroSection}>
        <div data-hero-stage className={styles.stage}>
          <div className={styles.galleryAnchor}>
            <div data-hero-gallery className={styles.gallery}>
              {heroGridImages.map((image) =>
                image.isMain ? (
                  <div key={image.id} data-hero-center-tile className={styles.centerTile}>
                    {/* Contained, never cropped: the whole illustration stays visible. */}
                    <Image
                      fill
                      preload
                      quality={90}
                      src={image.src}
                      alt={image.alt}
                      sizes="(min-width: 768px) 100vw, 115vw"
                      className={styles.centerImage}
                      draggable={false}
                    />
                    <div data-hero-center-dim className={styles.centerDim} aria-hidden="true" />
                  </div>
                ) : (
                  <div key={image.id} className={styles.tile}>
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
                  </div>
                ),
              )}
            </div>
          </div>

          <div data-hero-dim className={styles.dim} aria-hidden="true" />

          {/* Shown on first paint, next to the large wordmark. */}
          <h1 data-hero-title className={styles.title}>
            <span className={styles.titleMuted}>{TITLE.muted}</span> {TITLE.rest}
          </h1>

          {/* Revealed on the darkened center tile as the visitor scrolls. */}
          <div className={styles.about}>
            <p data-hero-about-text className={styles.aboutText}>
              <SplitWords segments={ABOUT_SEGMENTS} />
            </p>
            <a data-hero-cta href="#about" className={styles.cta}>
              <span>About us</span>
              <span aria-hidden="true">↘</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
