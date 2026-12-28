import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { processAndUploadMedia } from "@/services/media.service";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedOfficeClient();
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

    const result = await processAndUploadMedia(supabase, file);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      url: result.url,
      fileName: result.fileName,
      originalName: result.originalName,
      sizeBytes: result.sizeBytes,
      storage: result.storage,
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
