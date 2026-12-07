import type { Metadata } from "next";

import { StickyTag } from "@/components/ui/sticky-tag";

export const metadata: Metadata = {
  title: "Our story",
  description: "How Sano Sansar, a children's home in Kathmandu, began and grew.",
};

/** Full "Our story" page. Placeholder for now: story content and animations come later. */
export default function OurStoryPage() {
  return (
    <main className="grid min-h-svh place-items-center px-7 py-32 text-center text-pencil max-md:px-[18px]">
      <div className="flex max-w-2xl flex-col items-center">
        <StickyTag>Our story</StickyTag>
        <h1 className="mt-6 font-heading text-5xl leading-[1.05] md:text-7xl">
          How our little world <span className="text-marker underline-wavy">began.</span>
        </h1>
        <p className="mt-6 font-body text-lg text-pencil/70 md:text-xl">
          The full story is coming soon.
        </p>
      </div>
    </main>
  );
}
