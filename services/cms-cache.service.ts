import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { BrandIdentityCMS, HeroCMS, SiteCMSData } from "@/domain/types";
import { readSiteCMS } from "./cms.service";

export const SITE_CMS_CACHE_TAG = "site-cms";

export interface ShellCmsSnapshot {
  updatedAt: string;
  brand: BrandIdentityCMS;
  hero: HeroCMS;
}

export function extractShellCms(data: SiteCMSData): ShellCmsSnapshot {
  return {
    updatedAt: data.updatedAt,
    brand: data.brand,
    hero: data.hero,
  };
}

const fetchPublicSiteCMSCached = unstable_cache(
  async (): Promise<SiteCMSData> => {
    try {
      return await readSiteCMS(null, false);
    } catch {
      return DEFAULT_CMS_DATA;
    }
  },
  ["helvetecha-public-site-cms-v1"],
  {
    tags: [SITE_CMS_CACHE_TAG],
    revalidate: 3600,
  }
);

export async function getCachedPublicSiteCMS(): Promise<SiteCMSData> {
  try {
    return await fetchPublicSiteCMSCached();
  } catch {
    return DEFAULT_CMS_DATA;
  }
}

export function invalidatePublicSiteCMS(productSlugs?: string[]): void {
  try {
    revalidateTag(SITE_CMS_CACHE_TAG, { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/", "page");
    revalidatePath("/p/[slug]", "page");
    revalidatePath("/about", "page");
    revalidatePath("/privacy", "page");
    revalidatePath("/terms", "page");
    revalidatePath("/sla", "page");

    if (productSlugs && productSlugs.length > 0) {
      for (const rawSlug of productSlugs) {
        const slug = rawSlug.trim().toLowerCase();
        if (slug) {
          revalidatePath(`/p/${slug}`, "page");
        }
      }
    }
  } catch {
    // Ignore outside Next.js request context (e.g. unit tests)
  }
}
