import { AboutSection } from "@/features/home/components/about-section";
import { HeroSection } from "@/features/home/components/hero-section";
import { StoryGlimpseSection } from "@/features/home/components/story-glimpse-section";

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <AboutSection />
      <StoryGlimpseSection />
    </main>
  );
}
