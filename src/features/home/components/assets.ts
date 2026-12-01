export type HeroGridImage = {
  id: number;
  src: string;
  alt: string;
  /** The center tile: fills the screen first, then holds the about text. */
  isMain?: boolean;
};

/** 3 × 3 hero grid, in reading order. The 5th item is the center tile. */
export const heroGridImages: HeroGridImage[] = [
  {
    id: 1,
    src: "/images/hero/school-children.webp",
    alt: "Smiling school children in uniform gathered around a volunteer",
  },
  {
    id: 2,
    src: "/images/hero/volunteers-circle.webp",
    alt: "Children and volunteers lying in a circle, smiling up at the camera",
  },
  {
    id: 3,
    src: "/images/hero/river-rafting-team.webp",
    alt: "Young people in helmets and life jackets rafting on a river",
  },
  {
    id: 4,
    src: "/images/hero/birthday-celebration.webp",
    alt: "Children celebrating a birthday with cake and red balloons",
  },
  {
    id: 5,
    src: "/images/hero/children-balancing-globe.webp",
    alt: "Illustration of three children working together to hold up the globe",
    isMain: true,
  },
  {
    id: 6,
    src: "/images/hero/shared-dinner.webp",
    alt: "Friends sharing a traditional dal bhat meal around a table",
  },
  {
    id: 7,
    src: "/images/hero/friends-on-grass.webp",
    alt: "Four girls lying head to head on the grass, laughing",
  },
  {
    id: 8,
    src: "/images/hero/community-gathering.webp",
    alt: "The Sano Sansar family gathered together at a celebration",
  },
  {
    id: 9,
    src: "/images/hero/rafting-group.webp",
    alt: "A large group of children in rafting gear cheering together",
  },
];
