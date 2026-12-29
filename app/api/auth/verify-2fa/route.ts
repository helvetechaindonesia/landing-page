import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { verifyLoginTwoFactor } from "@/services/auth.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "auth-verify-2fa",
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as {
      challengeId?: string;
      email?: string;
      password?: string;
      code?: string;
      rememberMe?: boolean;
    };

    const userAgent = request.headers.get("user-agent");
    const result = await verifyLoginTwoFactor(body, userAgent);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      user: result.user,
      session: result.session,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal memverifikasi kode 2 langkah.",
      },
      { status: 500 }
    );
  }
}
