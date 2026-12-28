import { NextResponse } from "next/server";
import { confirmForgotPasswordReset } from "@/services/auth.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      challengeId?: string;
      email?: string;
      code?: string;
      newPassword?: string;
    };
    const result = await confirmForgotPasswordReset(body);

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true, message: result.message });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengatur ulang kata sandi.",
      },
      { status: 500 }
    );
  }
}
