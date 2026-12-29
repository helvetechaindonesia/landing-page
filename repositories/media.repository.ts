import type { SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";
import { STORAGE_BUCKETS } from "@/database/tables";

export interface StoredMediaResult {
  url: string;
  storage: "supabase" | "local";
}

export async function uploadCmsMedia(
  supabase: SupabaseClient,
  opts: {
    storagePath: string;
    fileName: string;
    buffer: Buffer;
    contentType: string;
  }
): Promise<StoredMediaResult> {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKETS.CMS_MEDIA)
      .upload(opts.storagePath, opts.buffer, {
        contentType: opts.contentType,
        cacheControl: "31536000",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Upload ke Supabase Storage gagal: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from(STORAGE_BUCKETS.CMS_MEDIA)
      .getPublicUrl(opts.storagePath);

    return { url: data.publicUrl, storage: "supabase" };
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, opts.fileName), opts.buffer);

  return { url: `/uploads/${opts.fileName}`, storage: "local" };
}

export function extractCmsMediaStoragePath(url?: string | null): string | null {
  if (!url) return null;
  const marker = `/storage/v1/object/public/${STORAGE_BUCKETS.CMS_MEDIA}/`;
  const idx = url.indexOf(marker);
  if (idx === -1) return null;
  const raw = url.slice(idx + marker.length).split("?")[0];
  return raw ? decodeURIComponent(raw) : null;
}

export async function deleteCmsMediaUrls(
  supabase: SupabaseClient,
  urls: string[]
): Promise<void> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || urls.length === 0) return;

  const paths = Array.from(
    new Set(
      urls
        .map((u) => extractCmsMediaStoragePath(u))
        .filter((p): p is string => Boolean(p))
    )
  );
  if (paths.length === 0) return;

  try {
    await supabase.storage.from(STORAGE_BUCKETS.CMS_MEDIA).remove(paths);
  } catch {
    // Non-blocking cleanup: never break CMS save if orphan removal fails
  }
}
