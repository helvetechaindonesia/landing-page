import { revalidatePath, revalidateTag, unstable_cache } from "next/cache";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { SiteCMSData } from "@/domain/types";
import { readSiteCMS } from "./cms.service";

export const SITE_CMS_CACHE_TAG = "site-cms";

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

export function invalidatePublicSiteCMS(): void {
  try {
    revalidateTag(SITE_CMS_CACHE_TAG, { expire: 0 });
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside Next.js request context (e.g. unit tests)
  }
}
