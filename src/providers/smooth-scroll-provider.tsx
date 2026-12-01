"use client";

import Lenis from "lenis";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

import { gsap, ScrollTrigger } from "@/lib/gsap";

const LenisContext = createContext<Lenis | null>(null);

/** Returns the active Lenis instance, or `null` when smooth scrolling is off. */
export function useLenis() {
  return useContext(LenisContext);
}

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

type SmoothScrollProviderProps = {
  children: ReactNode;
};

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
    let instance: Lenis | null = null;

    // GSAP's ticker is the single rAF loop: it drives Lenis (autoRaf is off).
    const onTick = (time: number) => instance?.raf(time * 1000);

    const start = () => {
      if (instance) return;
      instance = new Lenis({ autoRaf: false });
      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(onTick);
      // Keep Lenis and ScrollTrigger in sync after tab switches / long frames.
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    };

    const stop = () => {
      if (!instance) return;
      gsap.ticker.remove(onTick);
      gsap.ticker.lagSmoothing(500, 33); // GSAP defaults
      instance.destroy(); // also removes Lenis' own listeners
      instance = null;
      setLenis(null);
    };

    const sync = () => {
      if (mediaQuery.matches) stop();
      else start();
      ScrollTrigger.refresh();
    };

    sync();
    mediaQuery.addEventListener("change", sync);

    return () => {
      mediaQuery.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
