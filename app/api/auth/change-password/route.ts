import { NextResponse } from "next/server";
import { changeOfficePassword } from "@/services/auth.service";

export async function POST(request: Request) {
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
