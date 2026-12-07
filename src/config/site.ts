export const siteConfig = {
  name: "Sano Sansar",
  description: "Sano Sansar is a non-profit organization.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en",
} as const;

export type SiteConfig = typeof siteConfig;
