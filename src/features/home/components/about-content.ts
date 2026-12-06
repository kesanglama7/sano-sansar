/*
 * About us section content, from Fundació Petit Món's own "Who we are" page.
 * Photos are still placeholders from the hero set. Keep the words here, the
 * layout in about-section.tsx.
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
  lead: "Sano Sansar means “small world” in Nepali, just as Petit Món does in Catalan. We are the Nepal home of Fundació Petit Món.",
  title: "Our first steps",
  paragraphs: [
    "Petit Món's very first project was a refuge in Kathmandu for girls rescued from the streets and from trafficking. It began with the help of the Karmapa Society and its founder, Gustavo Pacheco, who first told us about these girls and how we could help them.",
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

export const aboutCards: AboutCard[] = [
  {
    title: "Who we are",
    text: "Petit Món is a charity founded in 2008 in Barcelona to improve the quality of life of the most vulnerable groups in society, with the express aim of giving them a better future.",
    accent: "ink",
  },
  {
    title: "Our goals",
    text: "Three dreams guide our work. The first: to reach out to people, especially boys and girls, who have had difficult and challenging lives, and help them build a better life for themselves.",
    accent: "pencil",
  },
  {
    title: "Our projects",
    text: "Every project starts from a detailed, in-depth knowledge of the difficult, often dramatic, circumstances of a group or a person. We use that knowledge to change the present.",
    accent: "marker",
  },
];
