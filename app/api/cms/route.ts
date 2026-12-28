import { NextResponse } from "next/server";
import {
  createCookieServerClient,
  getAuthenticatedOfficeClient,
} from "@/database/server";
import { DEFAULT_CMS_DATA } from "@/domain/defaults";
import type { SiteCMSData } from "@/domain/types";
import { readSiteCMS, writeSiteCMS } from "@/services/cms.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { supabase } = await createCookieServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const data = await readSiteCMS(supabase, Boolean(user));
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[GET /api/cms] Supabase error, falling back to defaults:", err);
    return NextResponse.json(DEFAULT_CMS_DATA, {
      headers: { "Cache-Control": "no-store" },
    });
  }
}

export async function POST(request: Request) {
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

    const saved = await writeSiteCMS(body, Boolean(body.reset), supabase);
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
