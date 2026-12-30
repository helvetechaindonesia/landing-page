import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { prepareSignedMediaUpload } from "@/services/media.service";
import { assertOfficePermission } from "@/services/rbac.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "office-media-upload",
    maxRequests: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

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

    const perm = await assertOfficePermission(supabase, user, "media:upload");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Akses unggah media ditolak." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      name?: string;
      size?: number;
      type?: string;
    };

    if (!body?.name || typeof body.size !== "number" || body.size <= 0) {
      return NextResponse.json(
        { ok: false, error: "Metadata file tidak lengkap." },
        { status: 400 }
      );
    }

    const result = await prepareSignedMediaUpload(supabase, {
      name: body.name,
      size: body.size,
      type: body.type,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      signedUrl: result.signedUrl,
      token: result.token,
      path: result.path,
      url: result.url,
      fileName: result.fileName,
      contentType: result.contentType,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyiapkan unggahan media.",
      },
      { status: 500 }
    );
  }
}
