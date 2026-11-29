export type WhyUsCardVariant = "navy" | "sky" | "orange";

export interface WhyUsItem {
  id: string;
  monogram: string;
  category: string;
  year: string;
  title: string;
  recipientLines: string[];
  certificateHeading: string;
  certificateNote: string;
  verticalLabel: string;
  footerTag: string;
  variant: WhyUsCardVariant;
}

export const whyUsSectionData = {
  headingLine1: "Why Choose",
  headingLine2: "Vastu Vihar Nepal",
  description:
    "Housing experience from Eastern India, brought to Nepal in bungalows shaped by local heritage and modern construction methods.",
  items: [
    {
      id: "proven-legacy",
      monogram: "20k+",
      category: "Proven Heritage",
      year: "Since 1994",
      title: "More Than 20,000 Homes Completed.",
      recipientLines: ["20,000+ Homes in Eastern India", "Founded in 1994", "Bungalow Collection in Nepal"],
      certificateHeading: "Legacy & Reliability",
      certificateNote:
        "Vastu Vihar brings its housing experience in Eastern India to a bungalow collection in Nepal.",
      verticalLabel: "Proven Heritage",
      footerTag: "vastuvihar. why choose us",
      variant: "navy" as WhyUsCardVariant,
    },
    {
      id: "earthquake-resilient",
      monogram: "EQ.",
      category: "Structural Excellence",
      year: "Seismic Design",
      title: "Earthquake-Resilient Build.",
      recipientLines: ["Quadra-Core Foundations", "L-Shaped Columns", "Shear Walls & Seismic Bands"],
      certificateHeading: "Safety Assurance",
      certificateNote:
        "Reinforced concrete frames, shear walls and seismic bands help stabilize buildings under earthquake loads.",
      verticalLabel: "Structural Safety",
      footerTag: "vastuvihar. engineering",
      variant: "sky" as WhyUsCardVariant,
    },
    {
      id: "vastu-transparency",
      monogram: "NP",
      category: "Harmonious Living",
      year: "Designed for Nepal",
      title: "Homes Inspired by Nepal.",
      recipientLines: ["Local Architectural Heritage", "Modern Bungalow Layouts", "Access to City Amenities"],
      certificateHeading: "Architecture & Location",
      certificateNote:
        "The bungalow collection draws on Nepal’s architectural heritage and adapts to local terrain and family life.",
      verticalLabel: "Total Peace of Mind",
      footerTag: "vastuvihar. assurance",
      variant: "orange" as WhyUsCardVariant,
    },
  ] as WhyUsItem[],
};

// Aliases for backwards compatibility
export type AwardCardVariant = WhyUsCardVariant;
export type AwardItem = WhyUsItem;
export const awardsSectionData = {
  ...whyUsSectionData,
  awards: whyUsSectionData.items,
};
