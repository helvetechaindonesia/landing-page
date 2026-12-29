import type { MetadataRoute } from "next";
import { SITE_BASE_URL } from "@/services/seo.service";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/privacy", "/terms", "/sla", "/p/"],
        disallow: [
          "/office",
          "/office/",
          "/api/",
          "/dashboard",
          "/dashboard/",
          "/info",
          "/info/",
        ],
      },
    ],
    sitemap: `${SITE_BASE_URL}/sitemap.xml`,
    host: SITE_BASE_URL,
  };
}
