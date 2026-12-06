"use client";

import Link from "next/link";
import { useEffect, useRef, type MouseEvent } from "react";

import { siteConfig } from "@/config/site";
import { navItems } from "@/config/navigation";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** Sketchbook panel easing: cubic-bezier(0.76, 0, 0.24, 1) ≈ power4.inOut */
const EASE = "power4.inOut";

/*
 * The curved left edge. viewBox is 100 × 1000 and stretched to the panel
 * height, so it needs no window measurements.
 * Bulged: the control point sits outside the panel. Flat: on its edge.
 */
const CURVE_BULGED = "M100 0 L100 1000 Q-100 500 100 0";
const CURVE_FLAT = "M100 0 L100 1000 Q100 500 100 0";

type MenuPanelProps = {
  id: string;
  open: boolean;
  /** href of the section currently in view (shows the marker dot). */
  activeHref: string | null;
  onClose: () => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, href: string) => void;
};

/**
 * Off-canvas sidebar from the design system (header/mobile-nav): dark panel
 * slides in from the right with a curved edge, big hand-written links slide
 * in one after another. Animated with GSAP instead of Framer Motion.
 */
export function MenuPanel({ id, open, activeHref, onClose, onNavigate }: MenuPanelProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const select = gsap.utils.selector(rootRef);
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const timeline = gsap
        .timeline({ paused: true, defaults: { ease: EASE } })
        .set(rootRef.current, { visibility: "visible" }, 0)
        .fromTo(
          select("[data-menu-backdrop]"),
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: "none" },
          0,
        )
        .fromTo(
          select("[data-menu-panel]"),
          { xPercent: 100, x: 100 },
          { xPercent: 0, x: 0, duration: 0.8 },
          0,
        )
        .fromTo(
          select("[data-menu-curve]"),
          { attr: { d: CURVE_BULGED } },
          { attr: { d: CURVE_FLAT }, duration: 1 },
          0,
        )
        .fromTo(
          select("[data-menu-item]"),
          { x: 80, autoAlpha: 0 },
          { x: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05 },
          0.1,
        );

      if (reduceMotion) timeline.timeScale(20);
      timelineRef.current = timeline;
    },
    { scope: rootRef },
  );

  useEffect(() => {
    const timeline = timelineRef.current;
    if (!timeline) return;

    if (open) {
      timeline.timeScale(Math.max(timeline.timeScale(), 1)).play();
      firstLinkRef.current?.focus({ preventScroll: true });
    } else {
      timeline.reverse();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div ref={rootRef} className="invisible fixed inset-0 z-125" inert={!open}>
      {/* Backdrop (visible beside the panel on wider screens) */}
      <div
        data-menu-backdrop
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-pencil/40"
      />

      <nav
        id={id}
        data-menu-panel
        aria-label="Main navigation"
        className="absolute inset-y-0 right-0 w-full bg-[#1a1a1a] text-white md:w-[450px]"
      >
        <div className="flex h-full flex-col justify-between overflow-x-hidden overflow-y-auto px-12 pt-32 pb-10 max-md:px-10">
          <div className="flex flex-col gap-4">
            <p className="border-b border-white/30 pb-4 font-heading text-[11px] tracking-widest text-white/50 uppercase">
              Navigation
            </p>

            <ul className="flex flex-col gap-3" role="list">
              {navItems.map((item, index) => {
                const isActive = item.href === activeHref;
                return (
                  <li key={item.href} data-menu-item className="relative flex items-center">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute -left-7 size-2.5 rounded-full bg-marker transition-transform duration-300",
                        isActive ? "scale-100" : "scale-0",
                      )}
                    />
                    <Link
                      ref={index === 0 ? firstLinkRef : undefined}
                      href={item.href}
                      aria-current={isActive ? "location" : undefined}
                      onClick={(event) => onNavigate(event, item.href)}
                      className="font-heading text-5xl leading-tight transition-[translate,color] duration-200 hover:translate-x-2 hover:text-marker md:text-6xl"
                    >
                      {item.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <p data-menu-item className="font-body text-sm text-white/50">
            {siteConfig.description}
          </p>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 100 1000"
          preserveAspectRatio="none"
          className="pointer-events-none absolute top-0 -left-[99px] h-full w-[100px] fill-[#1a1a1a]"
        >
          <path data-menu-curve d={CURVE_BULGED} />
        </svg>
      </nav>
    </div>
  );
}
