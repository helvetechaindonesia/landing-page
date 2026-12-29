import type { MetadataRoute } from "next";
import { getCachedPublicSiteCMS } from "@/services/cms-cache.service";
import {
  SITE_BASE_URL,
  buildProductCanonicalUrl,
} from "@/services/seo.service";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cms = await getCachedPublicSiteCMS();
  const lastModified = cms.updatedAt ? new Date(cms.updatedAt) : new Date();

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: SITE_BASE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_BASE_URL}/about`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${SITE_BASE_URL}/privacy`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_BASE_URL}/terms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_BASE_URL}/sla`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  const productSubdomains: MetadataRoute.Sitemap = cms.products.map(
    (product) => ({
      url: buildProductCanonicalUrl(product.id),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    })
  );

  return [...staticPages, ...productSubdomains];
}
