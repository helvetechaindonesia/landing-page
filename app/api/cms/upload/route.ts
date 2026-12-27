import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getAuthenticatedOfficeUser } from "@/lib/supabase-auth";

const ALLOWED_EXT = new Set([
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

const DOC_EXT = new Set([".pdf", ".doc", ".docx", ".pptx", ".zip"]);

const MIME_MAP: Record<string, string> = {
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

export async function POST(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedOfficeUser();
    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Akses ditolak. Silakan masuk terlebih dahulu untuk mengunggah media.",
        },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "File tidak ditemukan." },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Format didukung: PNG, JPG, WEBP, MP4, WEBM, PDF, DOC, DOCX, PPTX, atau ZIP.",
        },
        { status: 400 }
      );
    }

    const isVideo = ext === ".mp4" || ext === ".webm";
    const isDoc = DOC_EXT.has(ext);
    const maxBytes = isVideo
      ? 40 * 1024 * 1024
      : isDoc
        ? 25 * 1024 * 1024
        : 8 * 1024 * 1024;

    if (file.size > maxBytes) {
      return NextResponse.json(
        { ok: false, error: "Ukuran file melebihi batas maksimum." },
        { status: 400 }
      );
    }

    const safeBase = path
      .basename(file.name, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "-")
      .slice(0, 48);
    const fileName = `${safeBase || "asset"}-${Date.now()}${ext}`;
    const folder = isVideo ? "videos" : isDoc ? "documents" : "images";
    const storagePath = `${folder}/${fileName}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const { error: uploadError } = await supabase.storage
        .from("cms-media")
        .upload(storagePath, buffer, {
          contentType: file.type || MIME_MAP[ext] || "application/octet-stream",
          upsert: false,
        });

      if (uploadError) {
        return NextResponse.json(
          {
            ok: false,
            error: `Upload ke Supabase Storage gagal: ${uploadError.message}`,
          },
          { status: 500 }
        );
      }

      const { data } = supabase.storage
        .from("cms-media")
        .getPublicUrl(storagePath);

      return NextResponse.json({
        ok: true,
        url: data.publicUrl,
        fileName,
        originalName: file.name,
        sizeBytes: file.size,
        storage: "supabase",
      });
    }

    // Local fallback when Supabase env vars are not configured
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadDir, { recursive: true });
    await fs.writeFile(path.join(uploadDir, fileName), buffer);

    return NextResponse.json({
      ok: true,
      url: `/uploads/${fileName}`,
      fileName,
      originalName: file.name,
      sizeBytes: file.size,
      storage: "local",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Upload gagal.",
      },
      { status: 500 }
    );
  }
}
