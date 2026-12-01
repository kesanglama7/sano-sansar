import { HeroSection } from "@/features/home/components/hero-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />

      {/*
       * Temporary next section. It is pulled up one viewport height so it
       * slides over the pinned hero during the last screen of the hero's
       * scroll. With reduced motion the hero is not pinned, so no overlap.
       */}
      <section
        id="about"
        aria-labelledby="about-title"
        className="relative z-20 -mt-[100svh] min-h-svh bg-brand-cream px-7 py-24 text-brand-ink motion-reduce:mt-0 max-md:px-[18px] max-md:py-[70px]"
      >
        <p className="font-mono text-xs font-semibold tracking-[0.18em] uppercase opacity-60">
          About us
        </p>
        <h2
          id="about-title"
          className="mt-10 text-[clamp(4rem,13vw,13rem)] leading-[0.8] font-black tracking-[-0.07em] uppercase"
        >
          Coming soon
        </h2>
      </section>
    </main>
  );
}
