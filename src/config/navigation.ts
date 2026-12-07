export type NavItem = {
  title: string;
  /** Hash links ("#about") scroll smoothly on the home page. */
  href: string;
};

/** Links shown in the sidebar menu. Add pages here as they are built. */
export const navItems: NavItem[] = [
  { title: "Home", href: "#home" },
  { title: "About us", href: "#about" },
  { title: "Our story", href: "#story" },
];
