"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

import type { AboutPhoto } from "./about-content";

/**
 * Where each polaroid lands once the pile bursts, plus its resting tilt.
 * The stage is exactly one screen tall, so photos are sized in vh: the whole
 * picture (photos + text) always fits on screen, as in the reference.
 *
 *   md and up (6 photos)          phones (4 photos)
 *   ┌──────────────────────┐      ┌────────────┐
 *   │ [0]     [1]      [2] │      │ [0]    [2] │
 *   │        text          │      │    text    │
 *   │ [3]     [4]      [5] │      │ [3]    [5] │
 *   └──────────────────────┘      └────────────┘
 *
 * The middle photos sit above the heading and below the button, so the text
 * column stays clear.
 */
const SLOTS = [
  {
    position: "top-[11%] left-0 w-[28vw] md:top-[12%] md:left-[6%] md:w-[22vh]",
    tilt: "-rotate-6",
  },
  {
    position: "hidden md:block md:top-[3%] md:left-[calc(50%-8vh)] md:w-[16vh]",
    tilt: "rotate-3",
  },
  {
    position: "top-[13%] right-0 w-[24vw] md:top-[13%] md:right-[8%] md:w-[17vh]",
    tilt: "rotate-6",
  },
  {
    position: "bottom-[4%] left-0 w-[30vw] md:bottom-[6%] md:left-[6%] md:w-[23vh]",
    tilt: "rotate-3",
  },
  {
    position: "hidden md:block md:bottom-[2%] md:left-[calc(50%-8vh)] md:w-[16vh]",
    tilt: "-rotate-3",
  },
  {
    position: "bottom-[3%] right-0 w-[32vw] md:bottom-[5%] md:right-[4%] md:w-[25vh]",
    tilt: "-rotate-2",
  },
] as const;

/**
 * How the photos sit in the pile before the burst: an offset from the
 * heading's center (px), a tilt (deg) and a size boost. In the reference the
 * pile is a tight, strongly tilted stack sitting right on the heading, with
 * only the top one or two photos really visible.
 */
const PILE = [
  { x: 10, y: 20, rotation: -16 },
  { x: -40, y: -10, rotation: 10 },
  { x: 30, y: -25, rotation: 18 },
  { x: -25, y: 15, rotation: -6 },
  { x: -5, y: -5, rotation: 7 },
  { x: 35, y: 10, rotation: -12 },
] as const;
const PILE_SCALE = { desktop: 1.35, mobile: 1.2 } as const;

/**
 * Timing measured frame by frame from design-reference/about-us.webm:
 *
 *  - The hook and the content are plain screens, one after the other. The
 *    hook simply scrolls away (no fade, no pin) while the content, with the
 *    pile glued to its heading, scrolls up from below.
 *  - The pile stays closed until the heading is about 60% down the screen,
 *    then bursts in one quick, snappy move (in the video it is over within
 *    ~15% of a screen of scrolling), so it is a played animation started at
 *    that scroll point, not one scrubbed across the whole scroll.
 *  - Scrolling back up past the same point plays it in reverse: the photos
 *    fly back onto the pile, ready to burst again on the way down.
 */
const BURST = {
  /** Heading center (marked data-burst-focus) passes this screen height. */
  start: "center 60%",
  duration: 0.7,
  stagger: 0.035,
  ease: "power3.out",
  /** Gathering back into the pile when scrolling up. */
  gatherDuration: 0.55,
  gatherEase: "power3.inOut",
} as const;

type PhotoBurstProps = {
  photos: AboutPhoto[];
  /** Hook: a whole screen on its own, before the photos arrive. */
  intro: ReactNode;
  /**
   * Content centered on the screen between the photos. Mark the heading with
   * data-burst-focus so the pile sits on it.
   */
  children: ReactNode;
  className?: string;
};

/**
 * Hook screen, then a screen where a pile of polaroids covers the heading
 * and bursts out around it (see BURST for the timing). Based on
 * design-reference/about-us.webm. With reduced motion the photos simply rest
 * in their final spots.
 */
export function PhotoBurst({ photos, intro, children, className }: PhotoBurstProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const select = gsap.utils.selector(rootRef);
      const scene = select<HTMLElement>("[data-burst-scene]")[0];
      if (!scene) return;
      const focus = select<HTMLElement>("[data-burst-focus]")[0] ?? scene;

      const media = gsap.matchMedia();

      // Desktop and mobile show different photos, so re-run on breakpoint changes.
      media.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767.98px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {};
          if (reduceMotion) return;

          // Only the photos shown at this breakpoint (hidden ones have no offsetParent).
          const cards = select<HTMLElement>("[data-burst-card]").filter(
            (card) => card.offsetParent !== null,
          );
          if (!cards.length) return;

          const pile = (index: number) => PILE[index % PILE.length];
          const pileScale = isDesktop ? PILE_SCALE.desktop : PILE_SCALE.mobile;

          // Center of the heading inside the scene (layout boxes, so
          // transforms don't matter).
          const focusCenter = () => {
            const sceneBox = scene.getBoundingClientRect();
            const focusBox = focus.getBoundingClientRect();
            return {
              x: focusBox.left - sceneBox.left + focusBox.width / 2,
              y: focusBox.top - sceneBox.top + focusBox.height / 2,
            };
          };

          // Where a card sits in the pile (measured fresh each time).
          const pileState = (card: HTMLElement, index: number) => {
            const center = focusCenter();
            return {
              x: center.x - (card.offsetLeft + card.offsetWidth / 2) + pile(index).x,
              y: center.y - (card.offsetTop + card.offsetHeight / 2) + pile(index).y,
              rotation: pile(index).rotation,
              scale: pileScale,
            };
          };

          let tween: gsap.core.Tween | null = null;
          let isOpen = false;

          // Burst: every card flies from the pile to its own spot.
          const open = () => {
            if (isOpen) return;
            isOpen = true;
            tween?.kill();
            tween = gsap.to(cards, {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              duration: BURST.duration,
              ease: BURST.ease,
              stagger: BURST.stagger,
              overwrite: true,
            });
          };

          // Gather: the burst in reverse, cards fly back onto the pile
          // (last one out is first one back).
          const close = (animate: boolean) => {
            isOpen = false;
            tween?.kill();
            if (!animate) {
              cards.forEach((card, index) => gsap.set(card, pileState(card, index)));
              return;
            }
            tween = gsap.to(cards, {
              x: (index: number, card: HTMLElement) => pileState(card, index).x,
              y: (index: number, card: HTMLElement) => pileState(card, index).y,
              rotation: (index: number) => pile(index).rotation,
              scale: pileScale,
              duration: BURST.gatherDuration,
              ease: BURST.gatherEase,
              stagger: { each: BURST.stagger, from: "end" },
              overwrite: true,
            });
          };

          close(false);

          // Burst when the heading passes its spot going down, gather again
          // when it passes back going up.
          ScrollTrigger.create({
            trigger: focus,
            start: BURST.start,
            onEnter: open,
            onLeaveBack: () => close(true),
            // Reload mid-page, jump link or resize: match the scroll position.
            onRefresh: (self) => {
              if (self.progress > 0) open();
              else close(false);
            },
          });
        },
      );

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return (
    <div ref={rootRef} className={className}>
      {/* Hook: one screen on its own */}
      <div className="grid h-svh min-h-[30rem] place-items-center">{intro}</div>

      {/* Scene: content with the photos around it, exactly one screen */}
      <div
        data-burst-scene
        className="relative grid h-svh min-h-[36rem] place-items-center overflow-x-clip"
      >
        {/* Text sits under the photos, as in the reference: the pile covers it until it bursts. */}
        <div className="relative z-0 w-full">{children}</div>

        {photos.slice(0, SLOTS.length).map((photo, index) => {
          const slot = SLOTS[index];
          return (
            <div
              key={photo.src}
              data-burst-card
              className={cn("absolute will-change-transform", slot.position)}
              // The first photo ends up on top of the pile.
              style={{ zIndex: 10 + SLOTS.length - index }}
            >
              <figure
                className={cn(
                  "group relative border-2 border-pencil bg-white p-1.5 pb-1 shadow-hard transition-[rotate,scale] duration-300 hover:scale-105 hover:rotate-0 md:p-2 md:pb-1.5",
                  slot.tilt,
                )}
              >
                <div className="tape" aria-hidden="true" />
                <div
                  className={cn(
                    "relative overflow-hidden border border-pencil/20 bg-muted",
                    photo.aspect,
                  )}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 35vh, 40vw"
                    className={cn("object-cover", photo.focus)}
                  />
                </div>
                <figcaption className="pt-1 text-center font-heading text-[clamp(0.75rem,1.8vh,1rem)] leading-tight max-md:hidden">
                  {photo.caption}
                </figcaption>
              </figure>
            </div>
          );
        })}
      </div>
    </div>
  );
}
