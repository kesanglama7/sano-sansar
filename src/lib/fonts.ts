/**
 * Sketchbook design system fonts (self-hosted by next/font at build time).
 * Both `.variable`s go on <html>; globals.css maps them to
 * `font-heading` (Kalam) and `font-body` (Patrick Hand).
 */
import { Kalam, Patrick_Hand } from "next/font/google";

/** Headings, numbers, labels that should feel "written". */
export const kalam = Kalam({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-kalam",
  display: "swap",
});

/** Body copy, nav, inputs, buttons, tags. */
export const patrickHand = Patrick_Hand({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-patrick-hand",
  display: "swap",
});
