import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * Allow all crawling and point to the sitemap's absolute URL (docs/05).
 * Pages marked `noindex` must never be blocked here — blocking the crawler
 * would hide the noindex directive from search engines.
 *
 * Under `output: 'export'` this is emitted as `out/robots.txt` at build time.
 */

// Required for `output: 'export'` — marks the route as fully static.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
