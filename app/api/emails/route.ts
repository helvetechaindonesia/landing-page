import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import type { OfficeEmailFolder } from "@/domain/types";
import { getOfficeMailbox } from "@/services/email-inbox.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const folder = (searchParams.get("folder") || "inbox") as
      | OfficeEmailFolder
      | "starred"
      | "all";
    const search = searchParams.get("q") || undefined;

    const data = await getOfficeMailbox(supabase, { folder, search });
    return NextResponse.json(
      { ok: true, ...data },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal memuat kotak email.",
      },
      { status: 500 }
    );
  }
}
