/*
 * About us section content. Photos are still placeholders from the hero set.
 * Keep the words here, the layout in about-section.tsx.
 */

export type AboutPhoto = {
  src: string;
  alt: string;
  caption: string;
  /** Frame shape (Tailwind aspect class); match the photo's orientation. */
  aspect: string;
  /** Which part of the photo stays in frame (Tailwind object-position). */
  focus?: string;
};

/** Polaroid collage beside the story. Placeholder photos from the hero set. */
export const aboutPhotos: AboutPhoto[] = [
  {
    src: "/images/hero/group-selfie.webp",
    alt: "Children and volunteers squeezing into a group selfie",
    caption: "One big family",
    aspect: "aspect-4/3",
  },
  {
    src: "/images/hero/garden-friends.webp",
    alt: "Friends spending time together in a garden",
    caption: "Growing together",
    aspect: "aspect-4/3",
  },
  {
    src: "/images/hero/student-with-gift.webp",
    alt: "A smiling boy in glasses and a school shirt holding a wrapped gift",
    caption: "Little joys",
    // Portrait photo: keep his face and the gift in frame.
    aspect: "aspect-3/4",
    focus: "object-[50%_30%]",
  },
];

export const aboutStory = {
  lead: "Sano Sansar means “small world” in Nepali. In Kathmandu, it is a home where children who have had a hard start find safety, care and a family.",
  title: "Our first steps",
  paragraphs: [
    "Our very first project was a refuge in Kathmandu for girls rescued from the streets and from trafficking. It began with the help of the Karmapa Society and its founder, Gustavo Pacheco, who first told us about these girls and how we could help them.",
    "Then plans changed. While our building was being finished, the government closed an isolated refuge run by another local NGO, and around thirty children who lived there moved into our new home. A project meant only for girls became a home for children from all kinds of backgrounds: the Sano Sansar Children's Home.",
  ],
} as const;

export const aboutQuote = {
  text: "Everyone is trying to accomplish something big, not realizing that life is made up of little things.",
  author: "Frank A. Clark",
} as const;

export type AboutCard = {
  title: string;
  text: string;
  /** Accent, alternated ink → pencil → marker as the design system asks. */
  accent: "ink" | "pencil" | "marker";
};

// Placeholder copy — replace with the organization's own words.
export const aboutCards: AboutCard[] = [
  {
    title: "Who we are",
    text: "Sano Sansar is a children's home in Kathmandu, Nepal: a small world where children from difficult backgrounds grow up safe, loved and together.",
    accent: "ink",
  },
  {
    title: "Our goals",
    text: "We reach out to children who have had difficult and challenging lives, and help them build a better life for themselves, one little step at a time.",
    accent: "pencil",
  },
  {
    title: "Our projects",
    text: "Every project starts from knowing a child's story in depth: their circumstances, needs and dreams. We use that knowledge to change the present.",
    accent: "marker",
  },
];
