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
