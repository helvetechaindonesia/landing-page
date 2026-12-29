import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { assertOfficePermission } from "@/services/rbac.service";
import { requestNewUserEmailOtp } from "@/services/user-management.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "office-user-verify-email",
    maxRequests: 8,
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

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

    const perm = await assertOfficePermission(supabase, user, "user:manage");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Hanya Owner yang dapat memverifikasi akun tim baru." },
        { status: 403 }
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
