/**
 * Centralized GSAP setup.
 *
 * Always import GSAP, plugins and `useGSAP` from this module (never directly
 * from "gsap") so plugins are registered exactly once. Only import it from
 * Client Components.
 *
 * To add a plugin later: import it here, add it to `registerPlugin`, and
 * re-export it.
 */
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

function registerGsapPlugins() {
  // Plugins touch `window`; skip registration during server rendering.
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(useGSAP, ScrollTrigger);
  registered = true;
}

registerGsapPlugins();

export { gsap, ScrollTrigger, useGSAP };
