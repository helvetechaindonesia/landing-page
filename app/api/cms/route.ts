import { NextResponse } from "next/server";
import {
  createCookieServerClient,
  getAuthenticatedOfficeClient,
} from "@/database/server";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { SiteCMSData } from "@/domain/types";
import {
  getCachedPublicSiteCMS,
  invalidatePublicSiteCMS,
} from "@/services/cms-cache.service";
import { guardApiRequest } from "@/services/api-guard.service";
import { readSiteCMS, writeSiteCMS } from "@/services/cms.service";
import { assertOfficePermission } from "@/services/rbac.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const cookieHeader = request.headers.get("cookie") || "";
    const hasAuthCookie = /\bsb-[a-z0-9-]+-auth-token/i.test(cookieHeader);

    // Fast path for public/anonymous requests: skip Supabase Auth round-trip completely
    if (!hasAuthCookie) {
      const publicData = await getCachedPublicSiteCMS();
      return NextResponse.json(publicData, {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
        },
      });
    }

    const { supabase } = await createCookieServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const data = await readSiteCMS(supabase, true);
      return NextResponse.json(data, {
        headers: { "Cache-Control": "private, no-store" },
      });
    }

    const publicData = await getCachedPublicSiteCMS();
    return NextResponse.json(publicData, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600",
      },
    });
  } catch (err) {
    console.error("[GET /api/cms] Supabase error, falling back to defaults:", err);
    return NextResponse.json(DEFAULT_CMS_DATA, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "office-cms-write",
    maxRequests: 40,
    windowMs: 5 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const { supabase, user } = await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Sesi login tidak ditemukan atau telah berakhir. Silakan masuk kembali di Helvetecha Office.",
        },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Partial<SiteCMSData> & {
      reset?: boolean;
    };

    const perm = await assertOfficePermission(
      supabase,
      user,
      body.reset ? "cms:reset" : "cms:write"
    );
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Akses tidak diizinkan." },
        { status: 403 }
      );
    }

    const saved = await writeSiteCMS(body, Boolean(body.reset), supabase);
    invalidatePublicSiteCMS();
    return NextResponse.json({ ok: true, data: saved });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan data CMS ke Supabase.",
      },
      { status: 500 }
    );
  }
}
