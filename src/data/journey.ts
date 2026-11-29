export interface JourneyMilestone {
  period: string;
  title: string;
  text: string;
}

export const journeyData = {
  headingLine1: "Our Journey",
  headingLine2: "Through Time",
  foundingYear: "1994",
  milestones: [
    {
      period: "1994",
      title: "Founded in India",
      text: "Vastu Vihar Technoculture began in India with support from HUDCO and BMTPC.",
    },
    {
      period: "Over time",
      title: "Growth in Eastern India",
      text: "Vastu Vihar completed more than 20,000 homes across Eastern India.",
    },
    {
      period: "Late 2025",
      title: "Arrival in Nepal",
      text: "Vastu Vihar brought its homebuilding and township experience to Nepal.",
    },
    {
      period: "Today",
      title: "Homes for Nepal",
      text: "Explore our Nepal bungalows and townships in Birtamode and Birgunj.",
    },
  ] satisfies JourneyMilestone[],
};
