import { ArrowUpRight } from "lucide-react";

import { WobblyButton } from "@/components/ui/wobbly-button";

import { PhotoBurst } from "./photo-burst";
import { storyGlimpse, storyHook, storyPhotos } from "./story-content";

/**
 * "Our story" glimpse. It slides up over the finished, pinned About us
 * section (z-30 above it): a screen with the hook line, then a screen where
 * the heading arrives under a pile of polaroids that bursts out around it
 * (see PhotoBurst). The button leads to /our-story.
 */
export function StoryGlimpseSection() {
  const { title, text, cta } = storyGlimpse;

  return (
    <section
      id="story"
      aria-labelledby="story-title"
      className="relative z-30 border-t-[3px] border-pencil bg-cream px-7 text-pencil max-md:px-[18px]"
    >
      <PhotoBurst
        photos={storyPhotos}
        intro={
          <p className="max-w-4xl text-center font-heading text-[clamp(2.75rem,9vh,6.5rem)] leading-[1.05] text-balance max-md:text-[clamp(2.5rem,12vw,3.5rem)]">
            {storyHook.plain}{" "}
            <span className="text-marker underline-wavy">{storyHook.highlight}</span>
          </p>
        }
      >
        {/* Sits slightly above center, like the reference (heading ~40% down). */}
        <div className="mx-auto flex max-w-2xl -translate-y-[4vh] flex-col items-center text-center">
          <h2
            id="story-title"
            data-burst-focus
            className="font-heading text-[clamp(2.5rem,8vh,5.5rem)] leading-[1.05] text-balance max-md:text-[clamp(2.25rem,11vw,3rem)]"
          >
            {title.plain} <span className="text-marker underline-wavy">{title.highlight}</span>
          </h2>
          <p className="mt-[clamp(0.75rem,2.5vh,1.5rem)] max-w-lg font-body text-[clamp(1rem,2.4vh,1.25rem)] leading-snug text-pencil/80">
            {text}
          </p>
          <div className="mt-[clamp(1rem,3vh,2rem)]">
            <WobblyButton href={cta.href} variant="ink">
              <span>{cta.label}</span>
              <ArrowUpRight aria-hidden="true" className="size-5" />
            </WobblyButton>
          </div>
        </div>
      </PhotoBurst>
    </section>
  );
}
