export interface ProjectStat {
  label: string;
  value: string | number;
  unit?: string;
}

export interface ProjectLayout {
  type: "2D" | "3D";
  url: string;
  label: string;
}

export interface AreaBreakdownItem {
  room: string;
  dimensions: string;
  features: string;
}

export interface AreaBreakdownCategory {
  categoryName: string;
  items: AreaBreakdownItem[];
}

export interface ProjectModelType {
  id: string;
  modelName: string;
  stats: ProjectStat[];
  layouts: ProjectLayout[];
  areaBreakdown: AreaBreakdownCategory[];
}

export interface ProjectItem {
  slug: string;
  name: string;
  price?: string;
  minPrice?: number;
  maxPrice?: number;
  description: string;
  youtubeId?: string;
  features: string[];
  benefits: string[];
  gallery: string[];
  modelTypes: ProjectModelType[];
}

export const STRUCTURAL_DESIGN_BENEFITS = [
  "Quadra-Core foundations distribute loads across four central core areas.",
  "L-shaped columns help manage vertical and horizontal loads while making better use of interior space.",
  "Reinforced concrete shear walls and seismic bands help improve stability under lateral loads.",
];

export const projectsData: Record<string, ProjectItem> = {
  "pashupati-bungalow": {
    slug: "pashupati-bungalow",
    name: "Pashupati Bungalow",
    description: "Inspired by the Pashupatinath Temple, Pashupati is a 2 BHK duplex row house designed for modern families seeking a quiet and comfortable home.",
    features: ["2 BHK PREMIUM LIVING", "G+1 BUNGALOW", "DEDICATED PARKING"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/pashupati/model-pashupati-wide.webp",
      "/pashupati/pashupati.jpeg",
    ],
    modelTypes: [
      {
        id: "pashupati-default",
        modelName: "2 BHK (G+1)",
        stats: [
          { label: "Builtup Area", value: 1460, unit: "Sqft" },
          { label: "Plot Area", value: 1540, unit: "Sqft" },
          { label: "Carpet Area", value: 1156, unit: "Sqft" },
          { label: "Bedrooms", value: 2 },
          { label: "Bathroom", value: 2 },
          { label: "HALL", value: 1 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: "G+1" },
        ],
        layouts: [
          { type: "2D", url: "/pashupati/pashupati-2d-plan.webp", label: "2D Floor Plan" },
          { type: "3D", url: "/pashupati/pashupati-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "kanchanjunga-bungalow": {
    slug: "kanchanjunga-bungalow",
    name: "Kanchanjunga Bungalow",
    description: "Kanchanjunga is a spacious 3 BHK bungalow designed for large families, with room for daily life and time together.",
    features: ["3 BHK VILLA COLLECTION", "G+1 DUPLEX LIVING", "2 PARKING SPACES"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/kanchanjunga/model-kanchanjunga-wide.webp",
      "/kanchanjunga/kanchanjunga.jpeg",
    ],
    modelTypes: [
      {
        id: "kanchanjunga-default",
        modelName: "3 BHK (G+1)",
        stats: [
          { label: "Builtup Area", value: 2450, unit: "Sqft" },
          { label: "Plot Area", value: 1800, unit: "Sqft" },
          { label: "Carpet Area", value: 1680, unit: "Sqft" },
          { label: "Bedrooms", value: 3 },
          { label: "Bathroom", value: 4 },
          { label: "Kitchen", value: 2 },
          { label: "Parking Place", value: 2 },
          { label: "Floors", value: "G+1" },
        ],
        layouts: [
          { type: "2D", url: "/kanchanjunga/Kanchanjunga-2d-plan.webp", label: "2D Floor Plan" },
          { type: "3D", url: "/kanchanjunga/kanchanjunga-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "sagarmatha-bungalow": {
    slug: "sagarmatha-bungalow",
    name: "Sagarmatha Bungalow",
    description: "Inspired by Mount Everest, Sagarmatha is a premium 5 BHK bungalow for large and joint families. Its layout balances shared family space with privacy.",
    features: ["5 BHK RESIDENCE", "G+2 STRUCTURE", "3 OPEN KITCHENS"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/sagarmatha/model-sagarmatha-wide.webp",
      "/sagarmatha/sagarmatha.jpeg",
    ],
    modelTypes: [
      {
        id: "sagarmatha-default",
        modelName: "5 BHK (G+2)",
        stats: [
          { label: "Builtup Area", value: 2285, unit: "Sqft" },
          { label: "Plot Area", value: 1600, unit: "Sqft" },
          { label: "Carpet Area", value: 1730, unit: "Sqft" },
          { label: "Bedrooms", value: 5 },
          { label: "Bathroom", value: 5 },
          { label: "Open Kitchen", value: 3 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: "G+2" },
        ],
        layouts: [
          { type: "2D", url: "/sagarmatha/sagarmatha-2d-plan.webp", label: "2D Floor Plan" },
          { type: "3D", url: "/sagarmatha/sagarmatha-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "suryodaya-bungalow": {
    slug: "suryodaya-bungalow",
    name: "Suryoday Bungalow",
    description: "Inspired by the first light of dawn, Suryoday is a 7 BHK residence with distinctive architecture and a layout designed for modern living.",
    features: ["7 BHK MODERN RESIDENCE", "G+1 GRAND LAYOUT", "DRAWING / OFFICE SPACE"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/suryodaya/model-suryodaya-wide.webp",
      "/suryodaya/suryodaya.jpeg",
    ],
    modelTypes: [
      {
        id: "suryodaya-default",
        modelName: "7 BHK (G+1)",
        stats: [
          { label: "Builtup Area", value: 3700, unit: "Sqft" },
          { label: "Plot Area", value: 2800, unit: "Sqft" },
          { label: "Carpet Area", value: 2817, unit: "Sqft" },
          { label: "Bedrooms", value: 7 },
          { label: "Bathroom", value: 4 },
          { label: "Drawing / Office", value: 1 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: "G+1" },
        ],
        layouts: [
          { type: "2D", url: "/suryodaya/suryodaya-2d-plan.webp", label: "2D Floor Plan" },
          { type: "3D", url: "/suryodaya/suryodaya-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "simplex-bungalow": {
    slug: "simplex-bungalow",
    name: "Simplex Bungalow",
    description: "Simplex is an airy bungalow designed for newlyweds and nuclear families who want a comfortable home with space to grow.",
    features: ["2 BHK COMMUNITY LIVING", "SINGLE FLOOR SIMPLEX", "DEDICATED PARKING"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/simplex/model-simplex-wide.webp",
    ],
    modelTypes: [
      {
        id: "simplex-default",
        modelName: "2 BHK (1 Floor)",
        stats: [
          { label: "Builtup Area", value: 850, unit: "Sqft" },
          { label: "Plot Area", value: 1400, unit: "Sqft" },
          { label: "Carpet Area", value: 650, unit: "Sqft" },
          { label: "Bedrooms", value: 2 },
          { label: "Bathroom", value: 2 },
          { label: "Toilet", value: 1 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: 1 },
        ],
        layouts: [
          { type: "3D", url: "/simplex/simplex-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "small-suryodaya-bungalow": {
    slug: "small-suryodaya-bungalow",
    name: "Small Suryodaya Bungalow",
    description: "A community shaped around space and nature.",
    features: ["5 BHK COMMUNITY LIVING", "SINGLE FLOOR LAYOUT", "DRAWING / OFFICE SPACE"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/small-suryodaya/model-small-suryodaya-wide.webp",
    ],
    modelTypes: [
      {
        id: "small-suryodaya-default",
        modelName: "5 BHK (1 Floor)",
        stats: [
          { label: "Builtup Area", value: 2230, unit: "Sqft" },
          { label: "Plot Area", value: 2410, unit: "Sqft" },
          { label: "Carpet Area", value: 2450, unit: "Sqft" },
          { label: "Bedrooms", value: 5 },
          { label: "Bathroom", value: 4 },
          { label: "Drawing / Office", value: 1 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: 1 },
        ],
        layouts: [
          { type: "2D", url: "/small-suryodaya/small_suryodaya-2d-plan.webp", label: "2D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },

  "bagmati-bungalow": {
    slug: "bagmati-bungalow",
    name: "Bagmati Bungalow",
    description: "Bagmati is a 4 BHK bungalow with spacious interiors and a quiet setting, designed for comfortable family living.",
    features: ["4 BHK COMMUNITY LIVING", "G+1 BUNGALOW", "DRAWING / OFFICE SPACE"],
    benefits: STRUCTURAL_DESIGN_BENEFITS,
    gallery: [
      "/bagmati/model-bagmati-wide.webp",
    ],
    modelTypes: [
      {
        id: "bagmati-default",
        modelName: "4 BHK (G+1)",
        stats: [
          { label: "Builtup Area", value: 2250, unit: "Sqft" },
          { label: "Plot Area", value: 1463, unit: "Sqft" },
          { label: "Carpet Area", value: 1740, unit: "Sqft" },
          { label: "Bedrooms", value: 4 },
          { label: "Bathroom", value: 4 },
          { label: "Drawing / Office", value: 1 },
          { label: "Parking Place", value: 1 },
          { label: "Floors", value: "G+1" },
        ],
        layouts: [
          { type: "2D", url: "/bagmati/bagmati-2d-plan.webp", label: "2D Floor Plan" },
          { type: "3D", url: "/bagmati/bagmati-3d.webp", label: "3D Floor Plan" },
        ],
        areaBreakdown: [],
      },
    ],
  },
};

export const projectsList: ProjectItem[] = Object.values(projectsData);
