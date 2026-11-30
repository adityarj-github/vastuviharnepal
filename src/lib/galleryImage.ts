const STORAGE_KEY_PREFIX_RE = /^(blogs|gallery|content)\//;
const EXTERNAL_OR_DATA_URL_RE = /^(https?:\/\/|data:|blob:)/i;

/**
 * Normalizes a gallery image reference into a renderable URL/path.
 * Handles bare storage keys (e.g. `gallery/123-photo.webp`) as well as
 * `/api/files/...`, static `/gallery/...`, and external `http(s)://` URLs.
 */
export function resolveGalleryImageUrl(src: string | null | undefined): string {
  const value = typeof src === "string" ? src.trim() : "";
  if (!value) return "";

  if (STORAGE_KEY_PREFIX_RE.test(value)) {
    return `/api/files/${value}`;
  }

  return value;
}

/**
 * Returns true when `next/image` optimization (`/_next/image`) must be bypassed.
 * On Cloudflare Workers (`@opennextjs/cloudflare`), `/_next/image` only serves
 * static `ASSETS` and returns 404 for dynamic Worker routes like `/api/files/...`,
 * as well as external URLs without configured remotePatterns.
 */
export function shouldBypassImageOptimization(src: string | null | undefined): boolean {
  const resolved = resolveGalleryImageUrl(src);
  if (!resolved) return false;

  return (
    resolved.startsWith("/api/files/") ||
    resolved.startsWith("/uploads/") ||
    EXTERNAL_OR_DATA_URL_RE.test(resolved)
  );
}
