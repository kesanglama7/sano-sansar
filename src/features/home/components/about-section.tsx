import { ArrowUpRight } from "lucide-react";
import Image from "next/image";

import { RevealGroup } from "@/components/animations/reveal-group";
import { StickyTag } from "@/components/ui/sticky-tag";
import { WobblyButton } from "@/components/ui/wobbly-button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

import { aboutCards, aboutPhotos, aboutQuote, aboutStory, type AboutCard } from "./about-content";

/** Per-photo placement: stacked grid on phones, scattered collage from md up. */
const photoLayout = [
  "col-span-2 -rotate-2 md:absolute md:top-0 md:left-0 md:w-[62%]",
  "rotate-3 md:absolute md:top-[34%] md:right-0 md:w-[48%]",
  // Portrait photo, so a narrower frame.
  "-rotate-1 md:absolute md:bottom-0 md:left-[10%] md:w-[34%]",
];

const accentClasses: Record<AboutCard["accent"], { shadow: string; text: string }> = {
  ink: { shadow: "shadow-ink", text: "text-ink" },
  pencil: { shadow: "shadow-hard", text: "text-pencil" },
  marker: { shadow: "shadow-marker", text: "text-marker" },
};

const externalLink = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * About us: Sano Sansar's story, a polaroid collage, a quote and three cards
 * about Fundació Petit Món.
 * Once the hero is pinned (html[data-hero-pinned], set by the hero) the
 * section is pulled up one viewport height so it slides over the hero during
 * the last screen of the hero's scroll. Without the pin there is no overlap.
 */
export function AboutSection() {
  const { parentOrg } = siteConfig;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative z-20 min-h-svh overflow-hidden border-t-[3px] border-pencil bg-notebook px-7 py-28 text-pencil in-data-hero-pinned:-mt-[100svh] max-md:px-[18px] max-md:pb-[70px]"
    >
      {/* Giant faint background word */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-16 right-0 font-heading text-[15rem] leading-none whitespace-nowrap text-muted opacity-60 select-none max-md:hidden"
      >
        sansar
      </span>

      <RevealGroup className="relative mx-auto max-w-6xl">
        {/* Heading */}
        <header className="max-w-3xl">
          <div data-reveal>
            <StickyTag>About us</StickyTag>
          </div>
          <h2
            id="about-title"
            data-reveal
            className="mt-8 font-heading text-5xl leading-[1.05] md:text-8xl"
          >
            A little world, <span className="text-marker underline-wavy">made together.</span>
          </h2>
        </header>

        {/* Story + collage */}
        <div className="mt-16 grid gap-16 md:mt-24 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-6">
            <p
              data-reveal
              className="max-w-xl font-body text-xl leading-relaxed text-pencil/80 md:text-2xl"
            >
              {aboutStory.lead}
            </p>

            <h3 data-reveal className="mt-10 font-heading text-3xl leading-[1.1] md:text-4xl">
              {aboutStory.title}
            </h3>

            {aboutStory.paragraphs.map((text) => (
              <p
                key={text}
                data-reveal
                className="mt-4 max-w-xl font-body text-lg leading-snug text-pencil/80"
              >
                {text}
              </p>
            ))}

            {/* "Same name, two languages" post-it */}
            <aside
              data-reveal
              aria-label="Our name"
              className="relative mt-10 max-w-sm rotate-[1.5deg] wobbly-sm border-2 border-pencil bg-postit p-5 shadow-hard"
            >
              <div className="tape" aria-hidden="true" />
              <p className="font-heading text-sm tracking-widest uppercase opacity-40">
                Same name, two languages
              </p>
              <p className="mt-2 font-heading text-2xl leading-snug">
                Petit Món <span className="text-pencil/50">(Catalan)</span>
                <br />= Sano Sansar <span className="text-pencil/50">(Nepali)</span>
                <br />= <span className="text-marker">small world</span>
              </p>
            </aside>

            <div data-reveal className="mt-10 flex flex-wrap gap-4">
              <WobblyButton href={parentOrg.url} variant="ink" {...externalLink}>
                <span>Visit {parentOrg.name}</span>
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </WobblyButton>
              <WobblyButton href={parentOrg.facebook} {...externalLink}>
                <span>Follow on Facebook</span>
                <ArrowUpRight aria-hidden="true" className="size-5" />
              </WobblyButton>
            </div>
          </div>

          {/* Polaroid collage (placeholder photos) */}
          <div className="grid grid-cols-2 items-start gap-6 md:relative md:col-span-6 md:block md:min-h-[620px]">
            {aboutPhotos.map((photo, index) => (
              <figure
                key={photo.src}
                data-reveal
                className={cn(
                  "group relative border-2 border-pencil bg-white p-3 pb-2 shadow-hard-lg transition-[rotate,scale] duration-300 hover:z-10 hover:scale-[1.02] hover:rotate-0",
                  photoLayout[index],
                )}
              >
                <div className="tape" aria-hidden="true" />
                <div
                  className={cn(
                    "relative overflow-hidden border border-pencil/20 bg-muted",
                    photo.aspect,
                  )}
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 768px) 30vw, 90vw"
                    className={cn(
                      "object-cover transition-transform duration-500 group-hover:scale-105",
                      photo.focus,
                    )}
                  />
                </div>
                <figcaption className="pt-2 text-center font-heading text-lg md:text-xl">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Quote */}
        <figure data-reveal className="mx-auto mt-28 max-w-3xl text-center md:mt-36">
          <blockquote className="font-heading text-3xl leading-snug md:text-5xl">
            <span aria-hidden="true" className="text-marker">
              &ldquo;
            </span>
            {aboutQuote.text}
            <span aria-hidden="true" className="text-marker">
              &rdquo;
            </span>
          </blockquote>
          <figcaption className="mt-5 font-body text-lg text-pencil/60">
            {aboutQuote.author}
          </figcaption>
        </figure>

        {/* About Petit Món */}
        <div className="mt-28 md:mt-36">
          <p data-reveal className="font-heading text-sm tracking-widest text-pencil/40 uppercase">
            About {parentOrg.name}
          </p>
          <ul role="list" className="mt-10 grid gap-12 md:grid-cols-3 md:gap-8">
            {aboutCards.map((card, index) => {
              const accent = accentClasses[card.accent];
              return (
                <li
                  key={card.title}
                  data-reveal
                  className={cn(
                    "relative wobbly-md border-[3px] border-pencil bg-white p-7 pt-9 transition-[rotate,scale] duration-100 hover:scale-[1.02]",
                    accent.shadow,
                    index % 2
                      ? "rotate-[1.5deg] hover:rotate-[-1deg]"
                      : "-rotate-[1.5deg] hover:rotate-[1deg]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-5 -left-4 rounded-blob border-2 border-pencil bg-postit px-4 py-1 font-heading text-lg shadow-hard-sm"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className={cn("font-heading text-3xl leading-[1.1]", accent.text)}>
                    {card.title}
                  </h3>
                  <p className="mt-3 font-body text-lg leading-snug text-pencil/80">{card.text}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </RevealGroup>
    </section>
  );
}
