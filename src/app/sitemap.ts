import type { MetadataRoute } from "next";
import { cityList } from "@/data/cities";
import { projectsList } from "@/data/projects";
import { getLiveBlogPosts, getLiveGalleryFolders } from "@/lib/data-fetchers";
import { getAllPriceLists } from "@/lib/priceLists";
import { siteOrigin } from "@/lib/site-url";

export const dynamic = "force-dynamic";

const publicPaths = [
  "/",
  "/about",
  "/blog",
  "/career",
  "/career/apply",
  "/career/open-application",
  "/cities",
  "/contact",
  "/contact/branch",
  "/contact/site",
  "/gallery",
  "/models",
  "/price-list",
  "/privacy-policy",
  "/quality",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, albums, priceLists] = await Promise.all([
    getLiveBlogPosts(),
    getLiveGalleryFolders(),
    getAllPriceLists().catch((error: unknown) => {
      console.error("Could not load price lists for the sitemap:", error);
      return [];
    }),
  ]);

  const paths = new Set([
    ...publicPaths,
    ...cityList.map(({ slug }) => `/cities/${encodeURIComponent(slug)}`),
    ...projectsList.map(({ slug }) => `/models/${encodeURIComponent(slug)}`),
    ...posts.map(({ slug }) => `/blog/${encodeURIComponent(slug)}`),
    ...albums.map(({ slug }) => `/gallery/${encodeURIComponent(slug)}`),
    ...priceLists
      .filter(({ status, isDeleted }) => status === "active" && !isDeleted)
      .map(({ project }) => `/price-list/${encodeURIComponent(project.slug)}`),
  ]);

  return Array.from(paths, (path) => ({ url: `${siteOrigin}${path}` }));
}
