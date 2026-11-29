import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import {
  QualityOverview,
} from "@/components/quality-page";
import { QualitySection } from "@/components/quality/QualitySection";
import { JourneySection } from "@/components/journey/JourneySection";

export const metadata: Metadata = {
  title: "Construction Quality & Engineering | Vastu Vihar Nepal",
  description:
    "Learn about Quadra-Core foundations, aluminium formwork, smart site safety and earthquake-resistant construction at Vastu Vihar Nepal.",
};

export default function QualityPage() {
  return (
    <main>
      <PageHero
        location="Construction Quality"
        bgImage="/hero/construction-hero.webp"
        bgImageAlt="Construction at Vastu Vihar Nepal"
        headingLine1="Uncompromising Quality,"
        headingLine2="Built For Generations"
        description="Explore the foundation, formwork, site safety and seismic design methods used by Vastu Vihar."
      />
      <QualityOverview />
      <QualitySection showInnovations={true} />
      <JourneySection />
    </main>
  );
}
