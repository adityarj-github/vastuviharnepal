export interface LogoAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface AboutData {
  brandName: string;
  region: string;
  heading: string;
  subheading: string;
  description: string;
  logos: {
    default: LogoAsset;
    dark: LogoAsset;
    white: LogoAsset;
  };
  icons: {
    favicon: string;
    appIcon: string;
  };
}

export const aboutData: AboutData = {
  brandName: "Vastu Vihar",
  region: "Nepal",
  heading: "Building Modern Living Spaces Across Nepal",
  subheading: "From Eastern India to Nepal, building homes since 1994.",
  description:
    "Vastu Vihar has completed more than 20,000 homes in Eastern India and brings Nepal a collection of bungalows inspired by its architectural heritage.",
  logos: {
    default: {
      src: "/vastu-logo-dark.webp",
      alt: "Vastu Vihar Nepal Logo",
      width: 180,
      height: 52,
    },
    dark: {
      src: "/vastu-logo-dark.webp",
      alt: "Vastu Vihar Nepal Dark Logo",
      width: 180,
      height: 52,
    },
    white: {
      src: "/vastu-white.svg",
      alt: "Vastu Vihar Nepal White Logo",
      width: 180,
      height: 52,
    },
  },
  icons: {
    favicon: "/favicon.webp",
    appIcon: "/icon.png",
  },
};


export interface AboutStat {
  id: string;
  value: number;
  suffix?: string;
  label: string;
  icon: "home" | "trust" | "employees" | "countries";
}

export interface AboutSectionData {
  eyebrow: string;
  descriptionLines: string[];
  stats: AboutStat[];
}

export const aboutSectionData: AboutSectionData = {
  eyebrow: "About",
  descriptionLines: [
    "Founded in 1994, Vastu Vihar has completed more than 20,000 homes in Eastern India.",
    "We bring that housing experience to Nepal with bungalows designed for local terrain and contemporary family life.",
  ],
  stats: [
    {
      id: "homes",
      value: 20,
      suffix: "k+",
      label: "Homes Completed in Eastern India",
      icon: "home",
    },
    {
      id: "years",
      value: 32,
      suffix: "+",
      label: "Years Delivering Homes",
      icon: "trust",
    },
    {
      id: "founded",
      value: 1994,
      label: "Founded",
      icon: "home",
    },
    {
      id: "countries",
      value: 2,
      label: "Countries",
      icon: "countries",
    },
  ],
};


export interface AboutPillar {
  number: string;
  title: string;
  description: string;
}

export interface AboutPageData {
  hero: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    description: string;
    image: string;
    imageAlt: string;
    cta: {
      label: string;
      href: string;
    };
  };
  story: {
    smallHeading: string;
    boldHeading: string;
    paragraphs: string[];
    vision: {
      label: string;
      text: string;
    };
    mission: {
      label: string;
      text: string;
    };
  };
  pillars: {
    headingLine1: string;
    headingLine2: string;
    description: string;
    items: AboutPillar[];
  };
}

export const aboutPageData: AboutPageData = {
  hero: {
    eyebrow: "About Vastu Vihar Nepal",
    headingLine1: "Building Planned",
    headingLine2: "Communities Since 1994",
    description:
      "Vastu Vihar began in Eastern India in 1994 and has completed more than 20,000 homes there. Its Nepal bungalow collection brings that experience to homes designed for local terrain and ways of living.",
    image: "/hero/about-hero.webp",
    imageAlt: "Vastu Vihar Nepal planned residential township",
    cta: {
      label: "Explore Our Models",
      href: "/models",
    },
  },
  story: {
    smallHeading: "Who We Are",
    boldHeading:
      "Three decades of engineering resilient, breathable, and family-first townships.",
    paragraphs: [
      "Vastu Vihar Technoculture was founded in 1994 with co-sponsorship from HUDCO and BMTPC in India. Vastu Vihar has since completed more than 20,000 homes in Eastern India.",
      "India and Nepal share cultural and historical ties. As roads and transport improve in Nepal, Vastu Vihar is bringing its experience to a collection of bungalows designed for local terrain and the needs of families.",
      "The collection draws on Nepal’s architectural heritage, shaped by Indian, Chinese and Tibetan influences, and pairs those influences with modern layouts.",
    ],
    vision: {
      label: "Our Vision",
      text: "To create homes in Nepal that reflect local architectural traditions and support contemporary family life.",
    },
    mission: {
      label: "Our Mission",
      text: "To design bungalows suited to Nepal’s terrain and apply construction methods that support safety, durability and efficient use of space.",
    },
  },
  pillars: {
    headingLine1: "What Guides",
    headingLine2: "Every Township",
    description:
      "Four foundational standards that shape how we plan, engineer, and hand over every home.",
    items: [
      {
        number: "01",
        title: "Architecture Rooted in Nepal",
        description:
          "The bungalow collection takes inspiration from the Indian, Chinese and Tibetan influences found in Nepal’s architectural heritage.",
      },
      {
        number: "02",
        title: "Structural Design",
        description:
          "Quadra-Core foundations, L-shaped columns, shear walls and seismic bands help manage loads and improve stability.",
      },
      {
        number: "03",
        title: "Access to the City",
        description:
          "Sites are selected for access to city amenities and transport while offering a quieter residential setting.",
      },
      {
        number: "04",
        title: "Integrated Community Life",
        description:
          "Planned amenities include a gated community, park, temple, swimming pool and shopping complex.",
      },
    ],
  },
};