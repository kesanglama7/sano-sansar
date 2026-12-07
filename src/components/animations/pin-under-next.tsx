"use client";

import { useRef } from "react";

import { gsap, useGSAP } from "@/lib/gsap";

/** Cover effect, matching the hero → about hand-off (see hero.tsx). */
const COVER = { parallax: -0.3, darkness: 0.6 } as const;

/**
 * Drop inside a section (as its last child) to keep that section pinned once
 * its bottom reaches the bottom of the screen, while the next section slides
 * up over it, the same hand-off as the hero → about us.
 * During that one screen of scroll the section's content rises more slowly
 * (parallax) and darkens. The next section must have a higher z-index and an
 * opaque background. With reduced motion it does nothing.
 */
export function PinUnderNext() {
  const dimRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const dim = dimRef.current;
    const section = dim?.parentElement;
    if (!dim || !section) return;

    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const content = Array.from(section.children).filter((child) => child !== dim);

      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: section,
            start: "bottom bottom",
            end: () => `+=${window.innerHeight}`,
            pin: true,
            // No extra space: the next section keeps its place and scrolls
            // up over this one.
            pinSpacing: false,
            scrub: true,
            invalidateOnRefresh: true,
          },
        })
        .fromTo(content, { y: 0 }, { y: () => window.innerHeight * COVER.parallax }, 0)
        .fromTo(dim, { opacity: 0 }, { opacity: COVER.darkness }, 0);
    });

    return () => media.revert();
  });

  return (
    <div
      ref={dimRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 bg-pencil opacity-0"
    />
  );
}
