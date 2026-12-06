import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Tone = "postit" | "marker" | "ink";

const tones: Record<Tone, string> = {
  postit: "bg-postit text-pencil",
  marker: "bg-marker text-white",
  ink: "bg-ink text-white",
};

type StickyTagProps = {
  children: ReactNode;
  /** Tailwind rotate class, default "-rotate-1" */
  tilt?: string;
  tone?: Tone;
  className?: string;
};

/** Small sticky-note label: section eyebrows, categories, locations. */
export function StickyTag({
  children,
  tilt = "-rotate-1",
  tone = "postit",
  className,
}: StickyTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 px-3 py-1",
        "font-body text-base",
        "wobbly-sm border-2 border-pencil shadow-hard-sm",
        tones[tone],
        tilt,
        className,
      )}
    >
      {children}
    </span>
  );
}
