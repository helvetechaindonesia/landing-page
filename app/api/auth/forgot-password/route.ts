import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { requestForgotPasswordOtp } from "@/services/auth.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "auth-forgot-password",
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as { email?: string };
    const result = await requestForgotPasswordOtp(body.email);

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
            : "Gagal mengirim kode reset kata sandi.",
      },
      { status: 500 }
    );
  }
}
