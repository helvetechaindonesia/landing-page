import { NextResponse } from "next/server";
import { requestForgotPasswordOtp } from "@/services/auth.service";

export async function POST(request: Request) {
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
