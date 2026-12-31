import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { SUPPORTED_COUNTRIES, SUPPORTED_YEARS } from "@/lib/data";

/**
 * Phase 1 URLs only (docs/05 sitemap 要点): /, /about, and the
 * country × year holiday and bridge-day pages — 22 URLs in total.
 *
 * Phase 2 routes (monthly pages /compare, /holidays/{c}/{y}/{m}) are appended
 * here only after they are unlocked, and the sitemap is resubmitted to GSC
 * and Bing Webmaster Tools.
 *
 * Under `output: 'export'` this file is evaluated at build time and emitted
 * as `out/sitemap.xml` — no request-time APIs are used, so it stays static.
 */

// Required for `output: 'export'` — marks the route as fully static.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified, changeFrequency: "weekly", priority: 1 },
    {
      url: `${SITE_URL}/about`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  for (const country of SUPPORTED_COUNTRIES) {
    for (const year of SUPPORTED_YEARS) {
      entries.push({
        url: `${SITE_URL}/holidays/${country}/${year}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.8,
      });
      entries.push({
        url: `${SITE_URL}/bridge-days/${country}/${year}`,
        lastModified,
        changeFrequency: "monthly",
        priority: 0.9,
      });
    }
  }

  return entries;
}
