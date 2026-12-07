import models from "./models.json";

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
  masterplan?: Record<string, MasterplanModel[]>;
}

export const STRUCTURAL_DESIGN_BENEFITS = [
  "Quadra-Core foundations distribute loads across four central core areas.",
  "L-shaped columns help manage vertical and horizontal loads while making better use of interior space.",
  "Reinforced concrete shear walls and seismic bands help improve stability under lateral loads.",
];

export interface MasterplanModel {
  count: number;
  plotArea: number;
  builtUpArea: number;
  carpetArea: number;
  floors: string;
}

type CatalogModel = Omit<ProjectItem, "benefits">;

export const projectsData: Record<string, ProjectItem> = Object.fromEntries(
  Object.values(models).map((model) => {
    const item = model as CatalogModel;
    return [
      item.slug,
      { ...item, benefits: STRUCTURAL_DESIGN_BENEFITS },
    ];
  }),
);

export const projectsList: ProjectItem[] = Object.values(projectsData);
