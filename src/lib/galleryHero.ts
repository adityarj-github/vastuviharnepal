export const MAX_HERO_IMAGES = 5;

export interface HeroImageInput {
  src: string;
  alt: string;
}

export function normalizeHeroImages(
  raw: unknown,
  folderTitle: string
): { images: HeroImageInput[] } | { error: string } {
  if (raw === undefined) return { images: [] };
  if (!Array.isArray(raw)) {
    return { error: "heroImages must be an array." };
  }
  if (raw.length > MAX_HERO_IMAGES) {
    return { error: `A maximum of ${MAX_HERO_IMAGES} hero images is allowed per collection.` };
  }

  const normalized: HeroImageInput[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i] as { src?: unknown; alt?: unknown } | null;
    const src = typeof item?.src === "string" ? item.src.trim() : "";
    if (!src || src.length > 2048) {
      return { error: `Hero image #${i + 1} has an invalid image URL.` };
    }
    const isSafeRelative =
      src.startsWith("/") &&
      !src.startsWith("//") &&
      !src.split("/").some((segment) => segment === "." || segment === "..");
    const isHttpUrl = /^https?:\/\//i.test(src);
    if (!isSafeRelative && !isHttpUrl) {
      return { error: `Hero image #${i + 1} has an invalid image path.` };
    }
    const altRaw = typeof item?.alt === "string" ? item.alt.trim() : "";
    const alt = (altRaw || `${folderTitle} hero photo ${i + 1}`).slice(0, 200);
    normalized.push({ src, alt });
  }

  return { images: normalized };
}
