import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import { uploadCmsMedia } from "@/repositories/media.repository";

export const ALLOWED_MEDIA_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".mp4",
  ".webm",
  ".pdf",
  ".doc",
  ".docx",
  ".pptx",
  ".zip",
]);

export const DOCUMENT_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".pptx",
  ".zip",
]);

export const VIDEO_EXTENSIONS = new Set([".mp4", ".webm"]);

export const MEDIA_MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".zip": "application/zip",
};

export interface MediaValidationResult {
  valid: boolean;
  error?: string;
  ext: string;
  folder: "images" | "videos" | "documents";
  maxBytes: number;
  contentType: string;
}

export function validateMediaDescriptor(file: {
  name: string;
  size: number;
  type?: string;
}): MediaValidationResult {
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_MEDIA_EXTENSIONS.has(ext)) {
    return {
      valid: false,
      error:
        "Format didukung: PNG, JPG, WEBP, MP4, WEBM, PDF, DOC, DOCX, PPTX, atau ZIP.",
      ext,
      folder: "images",
      maxBytes: 8 * 1024 * 1024,
      contentType: "application/octet-stream",
    };
  }

  const isVideo = VIDEO_EXTENSIONS.has(ext);
  const isDoc = DOCUMENT_EXTENSIONS.has(ext);
  const folder: "images" | "videos" | "documents" = isVideo
    ? "videos"
    : isDoc
      ? "documents"
      : "images";
  const maxBytes = isVideo
    ? 40 * 1024 * 1024
    : isDoc
      ? 25 * 1024 * 1024
      : 8 * 1024 * 1024;

  if (file.size > maxBytes) {
    return {
      valid: false,
      error: "Ukuran file melebihi batas maksimum.",
      ext,
      folder,
      maxBytes,
      contentType: file.type || MEDIA_MIME_MAP[ext] || "application/octet-stream",
    };
  }

  return {
    valid: true,
    ext,
    folder,
    maxBytes,
    contentType: file.type || MEDIA_MIME_MAP[ext] || "application/octet-stream",
  };
}

export async function processAndUploadMedia(
  supabase: SupabaseClient,
  file: File
) {
  const validation = validateMediaDescriptor({
    name: file.name,
    size: file.size,
    type: file.type,
  });

  if (!validation.valid) {
    return { ok: false as const, status: 400, error: validation.error! };
  }

  const safeBase = path
    .basename(file.name, validation.ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 48);
  const fileName = `${safeBase || "asset"}-${Date.now()}${validation.ext}`;
  const storagePath = `${validation.folder}/${fileName}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const stored = await uploadCmsMedia(supabase, {
    storagePath,
    fileName,
    buffer,
    contentType: validation.contentType,
  });

  return {
    ok: true as const,
    status: 200,
    url: stored.url,
    fileName,
    originalName: file.name,
    sizeBytes: file.size,
    storage: stored.storage,
  };
}
