import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Admin pages already serve noindex. Crawlers need to be able to read it.
      disallow: ["/api/admin/", "/api/auth/"],
    },
    sitemap: `${siteOrigin}/sitemap.xml`,
  };
}
