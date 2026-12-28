import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { requestNewUserEmailOtp } from "@/services/user-management.service";

export async function POST(request: Request) {
  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        {
          ok: false,
          sessionReplaced,
          error: "Akses ditolak. Silakan masuk terlebih dahulu.",
        },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { email?: string; name?: string };
    const result = await requestNewUserEmailOtp(supabase, body);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      challengeId: result.challengeId,
      maskedEmail: result.maskedEmail,
      deliveryMode: result.deliveryMode,
      ...(result.devCode ? { devCode: result.devCode } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengirim kode verifikasi email.",
      },
      { status: 500 }
    );
  }
}
