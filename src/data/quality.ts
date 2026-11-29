export interface QualityTechItem {
  id: string;
  shortTitle: string;
  summary: string;
  shortSummary?: string;
}

export const qualitySectionData = {
  smallHeading: "Construction Quality",
  boldDescription: "Vastu Vihar uses Quadra-Core foundations, aluminium formwork and earthquake-resistant design to build homes with safety, durability and efficient use of space in mind.",
  cta: { label: "Explore Construction Techniques", href: "/technology" },
  technologies: [
    {
      "id": "quadra-core",
      "shortTitle": "Quadra-Core Foundations",
      "summary": "The Quadra-Core foundation distributes loads across four central core areas to improve stability and reduce stress on individual columns.",
      "shortSummary": "Four core areas help distribute structural loads."
    },
    {
      "id": "l-columns",
      "shortTitle": "L-Column Design",
      "summary": "L-shaped columns at key load-bearing points help manage vertical and horizontal loads. The design reduces the need for additional internal supports and frees up interior space.",
      "shortSummary": "L-shaped columns manage loads and make better use of interior space."
    },
    {
      "id": "aluminium-formwork",
      "shortTitle": "Aluminium Formwork",
      "summary": "Aluminium shuttering is used to cast concrete with a uniform finish. The formwork allows for faster construction while maintaining consistency and durability.",
      "shortSummary": "Aluminium shuttering supports fast, consistent concrete construction."
    },
    {
      "id": "smart-site-safety",
      "shortTitle": "Smart Site Safety",
      "summary": "Connected wearables, smart sensors and predictive analytics help identify hazards early and improve safety and security on construction sites.",
      "shortSummary": "Wearables and smart sensors help detect site hazards early."
    },
    {
      "id": "seismic-design",
      "shortTitle": "Earthquake-Resistant Design",
      "summary": "Reinforced concrete frames, shear walls and seismic bands at key levels work together to improve stability during earthquakes. Vastu Vihar’s design brief cites Indian standards for these measures.",
      "shortSummary": "Concrete frames, shear walls and seismic bands improve stability."
    },
    {
      "id": "shear-walls",
      "shortTitle": "Reinforced Concrete Shear Walls",
      "summary": "Shear walls are vertical reinforced concrete elements that resist lateral loads. They work alongside the concrete framework, foundation and seismic bands to help stabilize the building.",
      "shortSummary": "Reinforced walls help handle lateral forces."
    }
  ]
};
