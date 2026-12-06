"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";

import { WobblyButton } from "@/components/ui/wobbly-button";
import { navItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { useLenis } from "@/providers/smooth-scroll-provider";

import { MenuPanel } from "./menu-panel";

const MENU_ID = "site-menu";

/** The hash link whose section is at, or above, the middle of the screen. */
function findActiveHref() {
  let active: string | null = null;
  for (const item of navItems) {
    if (!item.href.startsWith("#")) continue;
    const section = document.querySelector(item.href);
    if (section && section.getBoundingClientRect().top <= window.innerHeight / 2) {
      active = item.href;
    }
  }
  return active;
}

/** Fixed "Menu" toggle (sketchbook button) + the sliding sidebar menu. */
export function Header() {
  const lenis = useLenis();
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string | null>(null);

  const close = useCallback(() => setOpen(false), []);

  const toggle = () => {
    if (!open) setActiveHref(findActiveHref());
    setOpen(!open);
  };

  // Lock page scrolling while the menu is open.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    lenis?.stop();
    root.style.overflow = "hidden";
    return () => {
      lenis?.start();
      root.style.overflow = "";
    };
  }, [open, lenis]);

  const navigate = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false);
    if (!href.startsWith("#")) return;

    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;

    event.preventDefault();
    window.history.replaceState(null, "", href);
    if (lenis) {
      lenis.start();
      lenis.scrollTo(target, { duration: 1.4 });
    } else {
      document.documentElement.style.overflow = "";
      target.scrollIntoView();
    }
  };

  return (
    <header>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-130 flex justify-end px-[18px] py-5 max-md:px-3.5 max-md:py-4">
        <WobblyButton
          aria-expanded={open}
          aria-controls={MENU_ID}
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          onClick={toggle}
          className="pointer-events-auto min-w-[146px] justify-between max-md:min-w-[118px]"
        >
          <span>{open ? "Close" : "Menu"}</span>
          {/* Plus turns into a cross when the menu is open */}
          <span
            aria-hidden="true"
            className={cn(
              "relative size-3.5 transition-transform duration-300",
              open && "rotate-45",
            )}
          >
            <span className="absolute top-1/2 left-0 h-[3px] w-full -translate-y-1/2 rounded-xs bg-marker" />
            <span className="absolute top-0 left-1/2 h-full w-[3px] -translate-x-1/2 rounded-xs bg-marker" />
          </span>
        </WobblyButton>
      </div>

      <MenuPanel
        id={MENU_ID}
        open={open}
        activeHref={activeHref}
        onClose={close}
        onNavigate={navigate}
      />
    </header>
  );
}
