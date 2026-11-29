import type { Metadata } from "next";
import { PageHero } from "@/components/common/PageHero";
import { FinancePartners } from "@/components/common/FinancePartners";
import { ModelsGrid, ModelLeadSection } from "@/components/models-page";
import { projectsList } from "@/data/projects";
import { QualitySection } from "@/components/quality/QualitySection";

export const metadata: Metadata = {
  title: "Residence Models & Floor Plans | Vastu Vihar Nepal",
  description:
    "Explore Vastu Vihar Nepal's collection of modern, Vastu-compliant bungalows and duplex villas—including Pashupati, Kanchanjunga, Sagarmatha, and Suryoday.",
};

export default function ModelsPage() {
  return (
    <main>
      <PageHero
        location="Models"
        bgImage="/hero/models-hero.webp"
        bgImageAlt="Vastu Vihar Nepal Residential Bungalow Models"
        headingLine1="Our Residence Models,"
        headingLine2="Tailored For Living"
        description="Explore bungalows, duplex row houses and simplex homes inspired by Nepal’s architectural heritage and designed for contemporary living."
      />
      <ModelsGrid projects={projectsList} />
      <QualitySection />
      <FinancePartners />
      <div className="container" style={{ paddingBottom: "clamp(3.5rem, 6vw, 5.5rem)" }}>
        <ModelLeadSection />
      </div>
    </main>
  );
}
