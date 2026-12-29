import { NextResponse } from "next/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { logoutOfficeUser } from "@/services/auth.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "auth-logout",
    maxRequests: 20,
    windowMs: 5 * 60 * 1000,
  });
  if (blocked) return blocked;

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
