"use client";

import { useRef, type ComponentProps } from "react";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Design-system scroll reveal: ease [0.22, 1, 0.36, 1] ≈ power3.out. */
const REVEAL = { y: 28, duration: 0.5, ease: "power3.out", stagger: 0.06 } as const;

/**
 * Fades and lifts every `[data-reveal]` descendant into place the first time
 * it scrolls into view (once). Items that enter together are staggered.
 * With reduced motion nothing is hidden or animated.
 */
export function RevealGroup(props: ComponentProps<"div">) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-reveal]", rootRef.current);
        if (!items.length) return;

        gsap.set(items, { autoAlpha: 0, y: REVEAL.y });
        ScrollTrigger.batch(items, {
          start: "top bottom-=40",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              autoAlpha: 1,
              y: 0,
              duration: REVEAL.duration,
              ease: REVEAL.ease,
              stagger: REVEAL.stagger,
              overwrite: true,
            }),
        });
      });

      return () => media.revert();
    },
    { scope: rootRef },
  );

  return <div ref={rootRef} {...props} />;
}
