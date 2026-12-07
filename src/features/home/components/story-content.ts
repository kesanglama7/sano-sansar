/*
 * "Our story" glimpse on the home page: a short teaser that links to the full
 * /our-story page. Keep the words here, the layout in story-glimpse-section.tsx.
 */

import type { AboutPhoto } from "./about-content";

/**
 * Polaroids that burst out of a pile around the heading. The order matches
 * the slots in photo-burst.tsx; the 2nd and 5th only show from md up.
 * Placeholder photos from the hero set.
 */
export const storyPhotos: AboutPhoto[] = [
  {
    src: "/images/hero/group-selfie.webp",
    alt: "Children and volunteers squeezing into a group selfie",
    caption: "One big family",
    aspect: "aspect-4/3",
  },
  {
    src: "/images/hero/shared-dinner.webp",
    alt: "Friends sharing a traditional dal bhat meal around a table",
    caption: "Dal bhat time",
    aspect: "aspect-square",
  },
  {
    src: "/images/hero/student-with-gift.webp",
    alt: "A smiling boy in glasses and a school shirt holding a wrapped gift",
    caption: "Little joys",
    // Portrait photo: keep his face and the gift in frame.
    aspect: "aspect-3/4",
    focus: "object-[50%_30%]",
  },
  {
    src: "/images/hero/garden-friends.webp",
    alt: "Friends spending time together in a garden",
    caption: "Growing together",
    aspect: "aspect-4/3",
  },
  {
    src: "/images/hero/school-children.webp",
    alt: "Smiling school children in uniform gathered around a volunteer",
    caption: "School days",
    aspect: "aspect-square",
  },
  {
    src: "/images/hero/friends-on-grass.webp",
    alt: "Four girls lying head to head on the grass, laughing",
    caption: "Best friends",
    aspect: "aspect-4/3",
  },
];

// Placeholder copy — replace with the organization's own words.

/**
 * Hook shown alone on screen first (like "welcome friend" in the reference).
 * It plays on our name: sano = small.
 */
export const storyHook = {
  plain: "Every big story",
  highlight: "starts small.",
} as const;

export const storyGlimpse = {
  title: { plain: "How our little world", highlight: "began." },
  text: "It started as a refuge in Kathmandu for girls rescued from the streets. Today it is a home for children from all kinds of backgrounds.",
  cta: { label: "Read our story", href: "/our-story" },
} as const;
