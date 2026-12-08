/**
 * Shared timing and hand-off between the page preloader and the sections it
 * reveals, so the curtain and the content move as one sequence.
 *
 * All values in seconds, modeled on design-reference/preloader.webm:
 *
 *   0.00 ─ 0.30  first greeting fades in
 *   0.80 ─       greetings change every 0.15 s
 *   last word    stays at least 0.90 s, and until the page has loaded
 *   exit + 0.00  greeting fades out
 *   exit + 0.15  curtain slides up (0.8 s), its curved bottom edge flattening
 *   exit + 0.90  page content reveals (see onPreloaderExit)
 */
export const PRELOADER_TIMING = {
  fadeIn: 0.3,
  firstHold: 0.8,
  wordInterval: 0.15,
  lastHold: 0.9,
  /** Never wait longer than this for fonts and images. */
  maxWait: 6,
  textFadeOut: 0.25,
  slideDelay: 0.15,
  slideDuration: 0.8,
  curveDelay: 0.25,
  curveDuration: 0.7,
  /** When content starts revealing, from the start of the exit. */
  contentDelay: 0.9,
} as const;

/** Sketchbook panel easing, cubic-bezier(0.76, 0, 0.24, 1), as in the menu. */
export const PRELOADER_EASE = "power4.inOut";

export const PRELOADER_EXIT_EVENT = "preloader:exit";

/**
 * Calls `reveal(delay)` when content should start revealing: `delay` seconds
 * after the preloader's curtain begins to lift. With no preloader on the page
 * (it already finished, e.g. after a client-side navigation), it calls
 * `reveal(0)` right away. Returns a cleanup function.
 */
export function onPreloaderExit(reveal: (delay: number) => void) {
  const preloader = document.querySelector<HTMLElement>("[data-preloader]");

  if (!preloader || preloader.dataset.state === "exit") {
    reveal(0);
    return () => {};
  }

  const handleExit = () => reveal(PRELOADER_TIMING.contentDelay);
  window.addEventListener(PRELOADER_EXIT_EVENT, handleExit, { once: true });
  return () => window.removeEventListener(PRELOADER_EXIT_EVENT, handleExit);
}
