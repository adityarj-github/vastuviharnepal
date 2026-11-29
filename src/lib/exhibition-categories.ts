import { prisma } from "@/lib/prisma";
import { galleryFolders } from "@/data/gallery";

export interface ExhibitionCategoryPhotoDTO {
  id: string;
  categoryId: string;
  src: string;
  alt: string;
  caption: string | null;
  order: number;
}

export interface ExhibitionCategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  order: number;
  isVisible: boolean;
  photos: ExhibitionCategoryPhotoDTO[];
}

export const DEFAULT_EXHIBITION_CATEGORY_DEFS = [
  {
    name: "Awards & Accolades",
    slug: "awards-accolades",
    description: "Awards, trophies, certificates, and business excellence milestones.",
    matchers: ["expo", "award", "trophy", "milestone", "architecture"],
  },
  {
    name: "Media Coverage",
    slug: "media-coverage",
    description: "Newspaper features, media interviews, press coverage, and published articles.",
    matchers: ["press", "media", "news", "summit"],
  },
  {
    name: "CSR & Community",
    slug: "csr-community",
    description: "Social responsibility activities, community initiatives, and public welfare programmes.",
    matchers: ["tournament", "sport", "community", "csr", "welfare"],
  },
  {
    name: "Events & Celebrations",
    slug: "events-celebrations",
    description: "Corporate events, award ceremonies, company celebrations, and cultural programmes.",
    matchers: ["event", "celebration", "festival", "ceremony"],
  },
  {
    name: "Site Visits",
    slug: "site-visits",
    description: "Construction site visits, project inspections, and property showcases.",
    matchers: ["site", "construction", "bungalow", "park", "township"],
  },
  {
    name: "Team & Culture",
    slug: "team-culture",
    description: "Employee activities, internal meetings, team celebrations, and company culture.",
    matchers: ["team", "culture", "welcome", "homeowners"],
  },
] as const;

export function slugifyCategoryName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * Fetches exhibition categories from the database.
 * By default returns only visible categories ordered by `order` ascending.
 */
export async function getLiveExhibitionCategories(options?: {
  includeHidden?: boolean;
}): Promise<ExhibitionCategoryDTO[]> {
  try {
    if (!prisma.exhibitionCategory) {
      console.warn(
        "[exhibition-categories] Prisma client is missing ExhibitionCategory model (restart next dev if you just migrated)."
      );
      return [];
    }
    const categories = await prisma.exhibitionCategory.findMany({
      where: options?.includeHidden ? undefined : { isVisible: true },
      include: {
        photos: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { order: "asc" },
    });

    return categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      order: cat.order,
      isVisible: cat.isVisible,
      photos: cat.photos.map((p) => ({
        id: p.id,
        categoryId: p.categoryId,
        src: p.src,
        alt: p.alt,
        caption: p.caption,
        order: p.order,
      })),
    }));
  } catch (error) {
    console.error("Error fetching exhibition categories:", error);
    return [];
  }
}

/**
 * Seeds the 6 default exhibition categories ONLY when the table is completely empty.
 * Reuses existing GalleryFolder / GalleryImageItem photographs from the database.
 */
export async function seedDefaultExhibitionCategoriesIfEmpty(): Promise<number> {
  const existingCount = await prisma.exhibitionCategory.count();
  if (existingCount > 0) return 0;

  const dbFolders = await prisma.galleryFolder.findMany({
    include: { images: { orderBy: { order: "asc" } } },
    orderBy: { order: "asc" },
  });

  const pool =
    dbFolders.length > 0
      ? dbFolders.flatMap((f) => [
          { src: f.coverImage, alt: f.title, caption: f.description || null, tag: `${f.slug} ${f.category} ${f.title}`.toLowerCase() },
          ...f.images.map((img) => ({
            src: img.src,
            alt: img.alt,
            caption: img.caption || null,
            tag: `${f.slug} ${f.category} ${img.alt} ${img.caption ?? ""}`.toLowerCase(),
          })),
        ])
      : galleryFolders.flatMap((f) => [
          { src: f.coverImage, alt: f.title, caption: f.description || null, tag: `${f.slug} ${f.category} ${f.title}`.toLowerCase() },
          ...f.images.map((img) => ({
            src: img.src,
            alt: img.alt,
            caption: img.caption || null,
            tag: `${f.slug} ${f.category} ${img.alt} ${img.caption ?? ""}`.toLowerCase(),
          })),
        ]);

  const usedUrls = new Set<string>();

  for (let idx = 0; idx < DEFAULT_EXHIBITION_CATEGORY_DEFS.length; idx++) {
    const def = DEFAULT_EXHIBITION_CATEGORY_DEFS[idx];

    // Prefer unused photos matching category keywords, then fill up to 4 photos from remaining pool
    const matched = pool.filter(
      (p) => !usedUrls.has(p.src) && def.matchers.some((m) => p.tag.includes(m))
    );
    const chosen = matched.slice(0, 4);
    for (const item of chosen) usedUrls.add(item.src);

    if (chosen.length < 3) {
      const remaining = pool.filter((p) => !usedUrls.has(p.src));
      for (const item of remaining) {
        if (chosen.length >= 4) break;
        chosen.push(item);
        usedUrls.add(item.src);
      }
    }

    // If pool is small, allow graceful reuse without duplicating within the same category
    if (chosen.length < 3) {
      const catUrls = new Set(chosen.map((c) => c.src));
      for (let i = 0; i < pool.length && chosen.length < 3; i++) {
        const candidate = pool[(idx * 3 + i) % pool.length];
        if (!catUrls.has(candidate.src)) {
          chosen.push(candidate);
          catUrls.add(candidate.src);
        }
      }
    }

    await prisma.exhibitionCategory.create({
      data: {
        name: def.name,
        slug: def.slug,
        description: def.description,
        order: idx,
        isVisible: true,
        photos: {
          create: chosen.map((p, pIdx) => ({
            src: p.src,
            alt: p.alt,
            caption: p.caption,
            order: pIdx,
          })),
        },
      },
    });
  }

  return DEFAULT_EXHIBITION_CATEGORY_DEFS.length;
}
