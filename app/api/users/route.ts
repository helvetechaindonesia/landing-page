import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import {
  createVerifiedOfficeUser,
  listOfficeUsers,
} from "@/services/user-management.service";

export const dynamic = "force-dynamic";

export async function GET() {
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

    const result = await listOfficeUsers(supabase);
    return NextResponse.json(
      { ok: true, ...result },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal memuat daftar tim.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { supabase, user, session, sessionReplaced } =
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

    const body = (await request.json()) as {
      name?: string;
      role?: string;
      email?: string;
      access?: string;
      password?: string;
      phone?: string;
      department?: string;
      challengeId?: string;
      verificationCode?: string;
    };

    const actor = {
      name:
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Admin Helvetecha",
      email: user.email || "",
      accessToken: session?.access_token,
    };

    const result = await createVerifiedOfficeUser(supabase, actor, body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true, user: result.user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal menambahkan akun tim.",
      },
      { status: 500 }
    );
  }
}
