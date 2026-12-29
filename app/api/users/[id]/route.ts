import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { assertOfficePermission } from "@/services/rbac.service";
import {
  deleteOfficeUser,
  updateOfficeUser,
} from "@/services/user-management.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = guardApiRequest(request, {
    bucket: "office-user-update",
    maxRequests: 20,
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const { supabase, user, session, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const perm = await assertOfficePermission(supabase, user, "user:manage");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Hanya Owner yang dapat mengubah akun tim." },
        { status: 403 }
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
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = guardApiRequest(request, {
    bucket: "office-user-delete",
    maxRequests: 15,
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const { supabase, user, session, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const perm = await assertOfficePermission(supabase, user, "user:manage");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Hanya Owner yang dapat menghapus akun tim." },
        { status: 403 }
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
