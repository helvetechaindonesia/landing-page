import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { loginOfficeUser } from "@/services/auth.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "auth-login",
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const userAgent = request.headers.get("user-agent");
    const result = await loginOfficeUser(body, userAgent);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    if (result.requires2FA) {
      return NextResponse.json({
        ok: true,
        requires2FA: true,
        challengeId: result.challengeId,
        maskedEmail: result.maskedEmail,
        deliveryMode: result.deliveryMode,
        ...(result.devCode ? { devCode: result.devCode } : {}),
      });
    }

    return NextResponse.json({
      ok: true,
      requires2FA: false,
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
            : "Terjadi kendala saat memproses login.",
      },
      { status: 500 }
    );
  }
}
