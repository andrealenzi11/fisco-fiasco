import type { MetadataRoute } from "next";

import { SEO_DEFAULTS } from "@/seo/seoConfig";

// Required by `output: "export"`: generated once at build time.
export const dynamic = "force-static";

/**
 * Robots generation function for Next.js.
 * It returns an object defining the rules for web crawlers, including allowed and disallowed paths, and the location of the sitemap.
 *
 * @returns An object defining the robots.txt rules for Next.js.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/results"],
    },
    sitemap: `${SEO_DEFAULTS.baseUrl}/sitemap.xml`,
  };
}
