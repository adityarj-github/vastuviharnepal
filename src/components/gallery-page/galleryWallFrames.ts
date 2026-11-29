import type { GalleryFolder } from "@/data/gallery";
import type { ExhibitionCategoryDTO } from "@/lib/exhibition-categories";
import { GALLERY_DIMS } from "./gallery3d/constants";

export interface GalleryPhotoItem {
  id: string;
  url: string;
  title: string;
  category?: string;
}

export type ExhibitionZone = "main" | "awards" | "events" | "community" | "media";
export type FrameStyle = "large" | "medium" | "small";
export type FrameFinish = "bronze" | "walnut" | "matteBlack";

export const EXHIBITION_WALLS: readonly { id: ExhibitionZone; label: string }[] = [
  { id: "main", label: "Main Exhibition" },
  { id: "awards", label: "Awards & Recognition" },
  { id: "events", label: "Events & Celebrations" },
  { id: "community", label: "Community & Sports" },
  { id: "media", label: "Media & Press" },
];

export interface FrameStyleSpec {
  outerWidth: number;
  outerDepth: number;
  bevelInset: number;
  trimWidth: number;
  ledThickness: number;
  recessDepth: number;
  hasSconce: boolean;
}

export const FRAME_SPECS: Record<FrameStyle, FrameStyleSpec> = {
  large: {
    outerWidth: 0.085,
    outerDepth: 0.095,
    bevelInset: 0.018,
    trimWidth: 0.018,
    ledThickness: 0.012,
    recessDepth: 0.032,
    hasSconce: true,
  },
  medium: {
    outerWidth: 0.065,
    outerDepth: 0.075,
    bevelInset: 0.014,
    trimWidth: 0.014,
    ledThickness: 0.01,
    recessDepth: 0.025,
    hasSconce: true,
  },
  small: {
    outerWidth: 0.048,
    outerDepth: 0.058,
    bevelInset: 0.01,
    trimWidth: 0.011,
    ledThickness: 0.008,
    recessDepth: 0.02,
    hasSconce: false,
  },
};

export interface CircularFrameSlot {
  id: string;
  label: string;
  zone: string;
  columnIndex: number;
  /** Angle around the circular wall in radians (0 = -Z front center, +clockwise viewed from top). */
  angle: number;
  /** Vertical center height in meters. */
  height: number;
  /** [width, height] in meters. */
  size: [number, number];
  style: FrameStyle;
  finish: FrameFinish;
  isHero?: boolean;
}

interface BayColumnItem {
  id: string;
  label: string;
  height: number;
  size: [number, number];
  style: FrameStyle;
  finish: FrameFinish;
  isHero?: boolean;
}

interface BaySpec {
  zone: string;
  phiStart: number;
  phiEnd: number;
  columns: BayColumnItem[][];
}

/**
 * Computes evenly spaced, non-overlapping angular positions for each column
 * inside a curved exhibition bay using its actual arc length at frameMountRadius.
 */
function buildCircularBaySlots(bays: BaySpec[]): CircularFrameSlot[] {
  const slots: CircularFrameSlot[] = [];
  const r = GALLERY_DIMS.frameMountRadius;

  for (const bay of bays) {
    if (bay.columns.length === 0) continue;

    const colWidthsRad = bay.columns.map((col) => {
      const maxW = Math.max(...col.map((item) => item.size[0]));
      return maxW / r;
    });
    const totalFramesRad = colWidthsRad.reduce((sum, w) => sum + w, 0);
    const usableSpan = bay.phiEnd - bay.phiStart;
    const gapRad = Math.max(
      0.022,
      (usableSpan - totalFramesRad) / (bay.columns.length + 1)
    );

    let cursor = bay.phiStart + gapRad;
    bay.columns.forEach((col, colIdx) => {
      const colW = colWidthsRad[colIdx];
      const angle = cursor + colW / 2;
      for (const item of col) {
        slots.push({
          id: item.id,
          label: item.label,
          zone: bay.zone,
          columnIndex: colIdx,
          angle,
          height: item.height,
          size: item.size,
          style: item.style,
          finish: item.finish,
          isHero: item.isHero,
        });
      }
      cursor += colW + gapRad;
    });
  }

  return slots;
}

/**
 * Protected Main Exhibition Wall (Bay 1, centered at phi = 0 facing -Z).
 * Kept completely separate from dynamic ExhibitionCategory walls.
 */
const MAIN_EXHIBITION_BAY: BaySpec = {
  zone: "main",
  phiStart: -0.52,
  phiEnd: 0.52,
  columns: [
    [
      { id: "main-accent-left", label: "Left Accent", height: 1.82, size: [1.28, 2.05], style: "medium", finish: "bronze" },
    ],
    [
      { id: "center-left-top", label: "Left Top", height: 2.38, size: [1.65, 1.08], style: "medium", finish: "walnut" },
      { id: "center-left-bottom", label: "Left Bottom", height: 1.16, size: [1.65, 1.08], style: "medium", finish: "walnut" },
    ],
    [
      { id: "center-hero", label: "Feature Frame", height: 1.82, size: [2.35, 2.55], style: "large", finish: "bronze", isHero: true },
    ],
    [
      { id: "center-right-top", label: "Right Top", height: 2.38, size: [1.65, 1.08], style: "medium", finish: "walnut" },
      { id: "center-right-bottom", label: "Right Bottom", height: 1.16, size: [1.65, 1.08], style: "medium", finish: "walnut" },
    ],
    [
      { id: "main-accent-1", label: "Right Accent", height: 1.82, size: [1.28, 2.05], style: "medium", finish: "bronze" },
    ],
  ],
};

export const MAIN_WALL_SLOTS: CircularFrameSlot[] = buildCircularBaySlots([MAIN_EXHIBITION_BAY]);

// Legacy export kept for Main Wall editor compatibility
export const CIRCULAR_FRAME_SLOTS: CircularFrameSlot[] = MAIN_WALL_SLOTS;

export interface WallSlotConfig {
  id: string;
  wall: "center" | "left" | "right";
  position: [number, number, number];
  rotation: [number, number, number];
  size: [number, number];
  isHero?: boolean;
}

/** @deprecated Kept for legacy GalleryHeroMobile. */
export const WALL_SLOTS: WallSlotConfig[] = [
  { id: "center-hero", wall: "center", position: [0, 1.87, -3.92], rotation: [0, 0, 0], size: [2.35, 3.1], isHero: true },
  { id: "center-left-top", wall: "center", position: [-2.95, 2.78, -3.92], rotation: [0, 0, 0], size: [2.0, 1.3] },
  { id: "center-left-bottom", wall: "center", position: [-2.95, 1.22, -3.92], rotation: [0, 0, 0], size: [2.0, 1.3] },
  { id: "center-right-top", wall: "center", position: [2.95, 2.78, -3.92], rotation: [0, 0, 0], size: [2.0, 1.3] },
  { id: "center-right-bottom", wall: "center", position: [2.95, 1.22, -3.92], rotation: [0, 0, 0], size: [2.0, 1.3] },
  { id: "left-1", wall: "left", position: [-7.4, 1.55, -2.55], rotation: [0, Math.PI / 2, 0], size: [1.8, 1.4] },
  { id: "left-2", wall: "left", position: [-7.4, 1.55, -0.65], rotation: [0, Math.PI / 2, 0], size: [1.5, 2.2] },
  { id: "left-3", wall: "left", position: [-7.4, 1.55, 1.25], rotation: [0, Math.PI / 2, 0], size: [1.8, 1.4] },
  { id: "left-4", wall: "left", position: [-7.4, 1.55, 3.15], rotation: [0, Math.PI / 2, 0], size: [1.5, 2.2] },
  { id: "right-1", wall: "right", position: [7.4, 1.55, -2.55], rotation: [0, -Math.PI / 2, 0], size: [1.8, 1.4] },
  { id: "right-2", wall: "right", position: [7.4, 1.55, -0.65], rotation: [0, -Math.PI / 2, 0], size: [1.5, 2.2] },
  { id: "right-3", wall: "right", position: [7.4, 1.55, 1.25], rotation: [0, -Math.PI / 2, 0], size: [1.8, 1.4] },
  { id: "right-4", wall: "right", position: [7.4, 1.55, 3.15], rotation: [0, -Math.PI / 2, 0], size: [1.5, 2.2] },
];

export const DEFAULT_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  { id: "main-accent-left", url: "/gallery/expo/image-2.webp", title: "Masterplanned Bungalow Models Display", category: "Exhibitions" },
  { id: "center-left-top", url: "/gallery/expo/image-1.webp", title: "International Property Expo Pavilion", category: "Exhibitions" },
  { id: "center-left-bottom", url: "/gallery/tournament/image-1.webp", title: "Township Premier Cricket Championship", category: "Sports & Athletics" },
  { id: "center-hero", url: "/gallery/event/image-1.webp", title: "Township Grand Milestone Celebration", category: "Community Life" },
  { id: "center-right-top", url: "/gallery/press/image-1.webp", title: "National Infrastructure Media Briefing", category: "Press & Media" },
  { id: "center-right-bottom", url: "/gallery/event/image-2.webp", title: "Annual Homeowners Cultural Festival", category: "Community Life" },
  { id: "main-accent-1", url: "/gallery/expo/image-3.webp", title: "Birgunj Township Architecture Showcase", category: "Exhibitions" },
];

export type WallImage = { slotId: string; src: string; alt: string };

/**
 * Resolves the 7 protected Main Exhibition Wall frames using GalleryWallImage overrides
 * and GalleryFolder / DEFAULT_GALLERY_PHOTOS fallbacks.
 */
export function resolveGalleryWallFrames(folders: GalleryFolder[], overrides: WallImage[]) {
  const items: GalleryPhotoItem[] = folders.flatMap((folder) => [
    {
      id: `cover-${folder.slug}`,
      url: folder.coverImage,
      title: folder.title,
      category: folder.category,
    },
    ...folder.images.map((image, index) => ({
      id: `${folder.slug}-${index}`,
      url: image.src,
      title: image.caption || image.alt || folder.title,
      category: folder.category,
    })),
  ]);
  const bySlot = new Map(overrides.map((image) => [image.slotId, image]));

  return MAIN_WALL_SLOTS.map((slot, index) => {
    const fallback =
      DEFAULT_GALLERY_PHOTOS[index % DEFAULT_GALLERY_PHOTOS.length] ?? items[index];
    const override = bySlot.get(slot.id);
    const photo = override
      ? { ...fallback, id: slot.id, url: override.src, title: override.alt }
      : { ...fallback, id: slot.id };
    return { slotId: slot.id, zone: "main" as const, photo, fallback, custom: !!override };
  });
}

export interface DynamicCategoryBay {
  category: ExhibitionCategoryDTO;
  centerAngle: number;
  signageAngle: number;
  usableSpan: number;
  frames: { slot: CircularFrameSlot; photo: GalleryPhotoItem }[];
}

export interface DynamicExhibitionLayout {
  pierAnglesPhi: number[];
  plantAzimuths: number[];
  categoryBays: DynamicCategoryBay[];
}

/**
 * Dynamically allocates the 360° room around the protected Main Exhibition Wall
 * (phi in [-0.60, +0.60]) across any number of active ExhibitionCategory records.
 */
export function buildDynamicExhibitionLayout(
  categories: ExhibitionCategoryDTO[]
): DynamicExhibitionLayout {
  const MAIN_HALF = 0.6;
  const N = categories.length;

  if (N === 0) {
    return {
      pierAnglesPhi: [-MAIN_HALF, MAIN_HALF],
      plantAzimuths: [-0.76, 0.76],
      categoryBays: [],
    };
  }

  const remainingArc = Math.PI * 2 - MAIN_HALF * 2;
  const sectorSpan = remainingArc / N;

  // Place divider piers at every bay boundary around the 360° circle
  const pierAnglesPhi: number[] = [];
  for (let i = 0; i <= N; i++) {
    pierAnglesPhi.push(MAIN_HALF + i * sectorSpan);
  }

  // Place architectural indoor palms near alternating/spaced pier transitions (clear of frames)
  const plantAzimuths: number[] = [];
  const step = N > 6 ? 2 : 1;
  for (let i = 0; i < pierAnglesPhi.length - 1; i += step) {
    const p = pierAnglesPhi[i];
    // Offset slightly into the bay edge, away from the slat cluster
    const offset = i === 0 ? 0.14 : -0.14;
    plantAzimuths.push(p + offset);
  }

  const categoryBays: DynamicCategoryBay[] = categories.map((cat, bayIdx) => {
    const sectorStart = MAIN_HALF + bayIdx * sectorSpan;
    const sectorEnd = sectorStart + sectorSpan;
    const midPhi = (sectorStart + sectorEnd) / 2;
    const centerAngle = Math.atan2(Math.sin(midPhi), Math.cos(midPhi));

    const margin = Math.min(0.2, sectorSpan * 0.17);
    const phiStart = sectorStart + margin;
    const phiEnd = sectorEnd - margin;
    const usableSpan = Math.max(0.3, phiEnd - phiStart);
    const arcMeters = usableSpan * GALLERY_DIMS.frameMountRadius;

    // Select curated frame arrangement based on assigned photo count, bay index, and available arc width
    const photos = cat.photos;
    const count = photos.length;
    const columns: BayColumnItem[][] = [];

    if (count === 1) {
      const w = Math.min(1.85, arcMeters * 0.72);
      columns.push([
        {
          id: `${cat.slug}-0`,
          label: photos[0].alt,
          height: 1.66,
          size: [w, 1.45],
          style: "large",
          finish: "bronze",
        },
      ]);
    } else if (count === 2) {
      const colW = Math.min(1.55, (arcMeters - 0.4) / 2);
      columns.push(
        [{ id: `${cat.slug}-0`, label: photos[0].alt, height: 1.66, size: [colW, 1.35], style: "medium", finish: "bronze" }],
        [{ id: `${cat.slug}-1`, label: photos[1].alt, height: 1.66, size: [colW, 1.35], style: "medium", finish: "walnut" }]
      );
    } else if (count === 3) {
      const featW = Math.min(1.5, arcMeters * 0.36);
      const stackW = Math.min(1.45, arcMeters * 0.34);
      const featCol: BayColumnItem[] = [
        { id: `${cat.slug}-0`, label: photos[0].alt, height: 1.64, size: [featW, 1.88], style: "large", finish: "bronze" },
      ];
      const stackCol: BayColumnItem[] = [
        { id: `${cat.slug}-1`, label: photos[1].alt, height: 2.18, size: [stackW, 0.92], style: "medium", finish: "walnut" },
        { id: `${cat.slug}-2`, label: photos[2].alt, height: 1.12, size: [stackW, 0.92], style: "medium", finish: "walnut" },
      ];
      if (bayIdx % 2 === 0) columns.push(featCol, stackCol);
      else columns.push(stackCol, featCol);
    } else if (count === 4) {
      // 2x2 curated grid or varied feature + stack depending on bay index
      const colW = Math.min(1.5, (arcMeters - 0.5) / 2);
      if (bayIdx % 3 === 0 && arcMeters >= 4.2) {
        // 3 columns: large portrait + 2 stacked + medium portrait
        const fW = Math.min(1.38, arcMeters * 0.28);
        const sW = Math.min(1.32, arcMeters * 0.27);
        columns.push(
          [{ id: `${cat.slug}-0`, label: photos[0].alt, height: 1.64, size: [fW, 1.88], style: "large", finish: "bronze" }],
          [
            { id: `${cat.slug}-1`, label: photos[1].alt, height: 2.18, size: [sW, 0.9], style: "medium", finish: "walnut" },
            { id: `${cat.slug}-2`, label: photos[2].alt, height: 1.12, size: [sW, 0.9], style: "medium", finish: "walnut" },
          ],
          [{ id: `${cat.slug}-3`, label: photos[3].alt, height: 1.64, size: [fW, 1.88], style: "medium", finish: "bronze" }]
        );
      } else {
        columns.push(
          [
            { id: `${cat.slug}-0`, label: photos[0].alt, height: 2.18, size: [colW, 0.94], style: "medium", finish: "bronze" },
            { id: `${cat.slug}-1`, label: photos[1].alt, height: 1.12, size: [colW, 0.94], style: "medium", finish: "walnut" },
          ],
          [
            { id: `${cat.slug}-2`, label: photos[2].alt, height: 2.18, size: [colW, 0.94], style: "medium", finish: "walnut" },
            { id: `${cat.slug}-3`, label: photos[3].alt, height: 1.12, size: [colW, 0.94], style: "medium", finish: "bronze" },
          ]
        );
      }
    } else if (count >= 5) {
      const maxCols = arcMeters >= 4.6 ? 3 : 2;
      const colW = Math.min(1.35, (arcMeters - 0.55) / maxCols);
      if (maxCols === 3) {
        columns.push(
          [{ id: `${cat.slug}-0`, label: photos[0].alt, height: 1.64, size: [colW, 1.86], style: "large", finish: "bronze" }],
          [
            { id: `${cat.slug}-1`, label: photos[1].alt, height: 2.18, size: [colW, 0.9], style: "medium", finish: "walnut" },
            { id: `${cat.slug}-2`, label: photos[2].alt, height: 1.12, size: [colW, 0.9], style: "medium", finish: "walnut" },
          ],
          [
            { id: `${cat.slug}-3`, label: photos[3].alt, height: 2.18, size: [colW, 0.9], style: "small", finish: "matteBlack" },
            { id: `${cat.slug}-4`, label: photos[4].alt, height: 1.12, size: [colW, 0.9], style: "small", finish: "matteBlack" },
          ]
        );
      } else {
        columns.push(
          [
            { id: `${cat.slug}-0`, label: photos[0].alt, height: 2.18, size: [colW, 0.92], style: "medium", finish: "bronze" },
            { id: `${cat.slug}-1`, label: photos[1].alt, height: 1.12, size: [colW, 0.92], style: "medium", finish: "walnut" },
          ],
          [
            { id: `${cat.slug}-2`, label: photos[2].alt, height: 2.18, size: [colW, 0.92], style: "medium", finish: "walnut" },
            { id: `${cat.slug}-3`, label: photos[3].alt, height: 1.12, size: [colW, 0.92], style: "medium", finish: "bronze" },
          ]
        );
      }
    }

    const builtSlots = buildCircularBaySlots([
      { zone: cat.slug, phiStart, phiEnd, columns },
    ]);

    const frames = builtSlots.map((slot, idx) => {
      const photo = photos[idx];
      return {
        slot,
        photo: {
          id: `${cat.slug}-photo-${photo.id}`,
          url: photo.src,
          title: photo.caption || photo.alt || cat.name,
          category: cat.name,
        },
      };
    });

    return {
      category: cat,
      centerAngle,
      signageAngle: midPhi,
      usableSpan,
      frames,
    };
  });

  return { pierAnglesPhi, plantAzimuths, categoryBays };
}
