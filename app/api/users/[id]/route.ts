import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import {
  deleteOfficeUser,
  updateOfficeUser,
} from "@/services/user-management.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, user, session, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as {
      name?: string;
      role?: string;
      access?: string;
      status?: "Aktif" | "Nonaktif" | "Undangan";
      phone?: string;
      department?: string;
      twoFactorEnabled?: boolean;
      newPassword?: string;
    };

    const actor = {
      id: user.id,
      name:
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Admin Helvetecha",
      accessToken: session?.access_token,
    };

    const result = await updateOfficeUser(supabase, actor, id, body);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true, user: result.user });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal memperbarui akun tim.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, user, session, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const actor = {
      id: user.id,
      email: user.email || "",
      name:
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Admin Helvetecha",
      accessToken: session?.access_token,
    };

    const result = await deleteOfficeUser(supabase, actor, id);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal menghapus akun tim.",
      },
      { status: 500 }
    );
  }
}
