import { PageHero } from "@/components/common/PageHero";
import { AmenitiesMarquee } from "@/components/amenities/AmenitiesMarquee";
import { FinancePartners } from "@/components/common/FinancePartners";
import { AboutStoryStats } from "@/components/about-page/AboutStoryStats";
import { WhyUsSection } from "@/components/why-us";
import { JourneySection } from "@/components/journey/JourneySection";
import { aboutPageData } from "@/data/about";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Vastu Vihar Nepal",
  description:
    "Learn about Vastu Vihar’s founding in 1994, its 20,000+ homes in Eastern India and its bungalow collection in Nepal.",
};

export default function AboutPage() {
  const { hero } = aboutPageData;

  return (
    <main>
      <PageHero
        location="About Us"
        bgImage="/hero/about-hero.webp"
        bgImageAlt="Vastu Vihar Nepal"
        headingLine1={hero.headingLine1}
        headingLine2={hero.headingLine2}
        description={hero.description}
      />
      <AboutStoryStats />
      <JourneySection />
      <WhyUsSection />
      <FinancePartners />
      <AmenitiesMarquee />
    </main>
  );
}
