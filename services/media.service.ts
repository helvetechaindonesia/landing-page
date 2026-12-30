import path from "path";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  createSignedCmsMediaUpload,
  uploadCmsMedia,
} from "@/repositories/media.repository";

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

export function verifyMediaMagicBytes(
  buffer: Buffer,
  ext: string
): { valid: boolean; error?: string } {
  if (buffer.length < 4) {
    return { valid: false, error: "File terlalu kecil atau rusak." };
  }

  const normalizedExt = ext.toLowerCase();

  if (normalizedExt === ".png") {
    const ok =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan format PNG asli." };
  }

  if (normalizedExt === ".jpg" || normalizedExt === ".jpeg") {
    const ok = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan format JPEG asli." };
  }

  if (normalizedExt === ".webp") {
    const ok =
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP";
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan format WEBP asli." };
  }

  if (normalizedExt === ".pdf") {
    const ok = buffer.subarray(0, 5).toString("ascii") === "%PDF-";
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan dokumen PDF asli." };
  }

  if (
    normalizedExt === ".zip" ||
    normalizedExt === ".docx" ||
    normalizedExt === ".pptx"
  ) {
    const ok =
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05 || buffer[2] === 0x07);
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan arsip/dokumen Office asli." };
  }

  if (normalizedExt === ".doc") {
    const ok =
      buffer.length >= 8 &&
      buffer[0] === 0xd0 &&
      buffer[1] === 0xcf &&
      buffer[2] === 0x11 &&
      buffer[3] === 0xe0;
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan dokumen DOC asli." };
  }

  if (normalizedExt === ".mp4") {
    const ok =
      buffer.length >= 12 &&
      buffer.subarray(4, 8).toString("ascii") === "ftyp";
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan video MP4 asli." };
  }

  if (normalizedExt === ".webm") {
    const ok =
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3;
    return ok
      ? { valid: true }
      : { valid: false, error: "Signature biner file tidak cocok dengan video WEBM asli." };
  }

  return { valid: false, error: "Format file tidak diizinkan." };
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

  const buffer = Buffer.from(await file.arrayBuffer());
  const magic = verifyMediaMagicBytes(buffer, validation.ext);
  if (!magic.valid) {
    return { ok: false as const, status: 400, error: magic.error! };
  }

  const safeBase = path
    .basename(file.name, validation.ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 48);
  const fileName = `${safeBase || "asset"}-${Date.now()}${validation.ext}`;
  const storagePath = `${validation.folder}/${fileName}`;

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

export async function prepareSignedMediaUpload(
  supabase: SupabaseClient,
  descriptor: { name: string; size: number; type?: string }
) {
  const validation = validateMediaDescriptor(descriptor);
  if (!validation.valid) {
    return { ok: false as const, status: 400, error: validation.error! };
  }

  const safeBase = path
    .basename(descriptor.name, validation.ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .slice(0, 48);
  const fileName = `${safeBase || "asset"}-${Date.now()}${validation.ext}`;
  const storagePath = `${validation.folder}/${fileName}`;

  const target = await createSignedCmsMediaUpload(supabase, storagePath);

  return {
    ok: true as const,
    status: 200,
    signedUrl: target.signedUrl,
    token: target.token,
    path: target.path,
    url: target.publicUrl,
    fileName,
    contentType: validation.contentType,
  };
}
