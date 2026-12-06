export const siteConfig = {
  name: "Sano Sansar",
  description: "Sano Sansar is a non-profit organization.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en",
  /** The foundation Sano Sansar is the Nepal branch of. */
  parentOrg: {
    name: "Fundació Petit Món",
    url: "https://petitmon.org/",
    facebook: "https://www.facebook.com/FundacioPetitMon",
    /** Headquarters, for the footer / contact section. */
    address: [
      "Fundación Privada Petit Món",
      "C/ Josep Irla, 1-3, pl. 8, desp. 7",
      "08034 Barcelona",
    ],
    phone: "+34 93 205 81 90",
    founded: 2008,
  },
} as const;

export type SiteConfig = typeof siteConfig;
