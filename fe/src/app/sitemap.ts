import type { MetadataRoute } from "next";

import { SEO_DEFAULTS, dateLastModified } from "@/seo/seoConfig";

// Required by `output: "export"`: generated once at build time.
export const dynamic = "force-static";

/**
 * Sitemap generation function for Next.js.
 * It returns an array of sitemap entries, each containing the URL, last modified date, change frequency, and priority.
 *
 * @returns An array of sitemap entries for Next.js.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SEO_DEFAULTS.baseUrl;
  const lastModified = new Date(dateLastModified);
  return [
    {
      // Same URL as the canonical of the home page (with trailing slash).
      url: `${baseUrl}/`,
      lastModified,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/explanation`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    // /results is excluded (protected route, requires form submission)

    // /service-unavailable and /not-found are error pages (excluded)
  ];
}
