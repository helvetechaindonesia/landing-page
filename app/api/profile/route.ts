import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import type { OfficeUserProfile } from "@/domain/types";
import { invalidatePublicSiteCMS } from "@/services/cms-cache.service";
import { updateCurrentUserProfile } from "@/services/user-management.service";

export async function PATCH(request: Request) {
  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          sessionReplaced,
          error: sessionReplaced
            ? "Sesi telah digantikan oleh perangkat lain."
            : "Sesi login tidak ditemukan.",
        },
        { status: 401 }
      );
    }

    const body = (await request.json()) as Partial<OfficeUserProfile>;
    const res = await updateCurrentUserProfile(supabase, user, body);
    invalidatePublicSiteCMS();

    return NextResponse.json({
      ok: true,
      profile: res.profile,
      member: res.member,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal memperbarui profil.",
      },
      { status: 500 }
    );
  }
}
