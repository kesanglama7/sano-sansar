import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "solid" | "ink";

const variants: Record<Variant, string> = {
  /** White paper → marker red on hover (default) */
  primary: "bg-white text-pencil hover:bg-marker hover:text-white",
  /** Pencil-black CTA */
  solid: "bg-pencil text-white hover:bg-marker",
  /** Ink-blue CTA */
  ink: "bg-ink text-white hover:bg-pencil",
};

/**
 * Sketchbook button: thick pencil border, wobbly radius, hard shadow.
 * Press mechanic in CSS: hover slides toward its shadow, active lands flat.
 */
export const wobblyButtonClasses = (variant: Variant = "primary", className?: string) =>
  cn(
    "relative inline-flex min-h-12 items-center justify-center gap-3 px-6 py-3",
    "font-body text-lg leading-none md:text-xl",
    "wobbly-btn border-[3px] border-pencil shadow-hard",
    "cursor-pointer transition-[translate,box-shadow,background-color,color] duration-100 select-none",
    "hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-hard-sm",
    "active:translate-x-1 active:translate-y-1 active:shadow-none",
    "motion-reduce:translate-none",
    "disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    className,
  );

type CommonProps = { variant?: Variant; className?: string; children: ReactNode };

type WobblyButtonProps =
  | (CommonProps & { href: string } & Omit<ComponentProps<typeof Link>, "className" | "children">)
  | (CommonProps & { href?: undefined } & Omit<ComponentProps<"button">, "className" | "children">);

/** Renders a Next.js `<Link>` when `href` is given, otherwise a `<button>`. */
export function WobblyButton({ variant, className, children, ...props }: WobblyButtonProps) {
  const classes = wobblyButtonClasses(variant, className);

  if (props.href !== undefined) {
    return (
      <Link {...(props as ComponentProps<typeof Link>)} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" {...(props as ComponentProps<"button">)} className={classes}>
      {children}
    </button>
  );
}
