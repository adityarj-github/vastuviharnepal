import type { LucideIcon } from "lucide-react";
import {
  Baby,
  Compass,
  Droplets,
  Fence,
  Flower2,
  ShieldCheck,
  ShoppingBag,
  Trees,
  Users,
  Waves,
  Zap,
} from "lucide-react";

export interface AmenityItem {
  id: string;
  name: string;
  icon: LucideIcon;
}

export const amenitiesData: AmenityItem[] = [
  { id: "24-hours-security", name: "24 Hours Security", icon: ShieldCheck },
  { id: "kids-play-area", name: "Kids Play Area", icon: Baby },
  { id: "meditation-center", name: "Meditation Center", icon: Flower2 },
  { id: "multipurpose-hall", name: "Multipurpose Hall", icon: Users },
  { id: "shopping-complex", name: "Shopping Complex", icon: ShoppingBag },
  { id: "swimming-pool", name: "Swimming Pool", icon: Waves },
  { id: "vastu-shastra", name: "Vastu Shastra", icon: Compass },
  { id: "water-supply", name: "Water Supply", icon: Droplets },
  { id: "landscaped-gardens", name: "Landscaped Gardens", icon: Trees },
  { id: "gated-community", name: "Gated Community", icon: Fence },
  { id: "generator-supply", name: "Generator Supply", icon: Zap },
];
