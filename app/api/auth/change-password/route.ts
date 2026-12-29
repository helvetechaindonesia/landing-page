import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { changeOfficePassword } from "@/services/auth.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "auth-change-password",
    maxRequests: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const result = await changeOfficePassword(body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      loggedOut: Boolean(result.loggedOut),
      message: result.message,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal memperbarui kata sandi.",
      },
      { status: 500 }
    );
  }
}
