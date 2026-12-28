import { NextResponse } from "next/server";
import { logoutOfficeUser } from "@/services/auth.service";

export async function POST() {
  try {
    await logoutOfficeUser();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal mengakhiri sesi.",
      },
      { status: 500 }
    );
  }
}
