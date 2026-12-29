import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import type { OfficeEmailFolder } from "@/domain/types";
import { guardApiRequest } from "@/services/api-guard.service";
import {
  patchOfficeEmailMessage,
  removeOfficeEmailMessage,
} from "@/services/email-inbox.service";
import { assertOfficePermission } from "@/services/rbac.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = guardApiRequest(request, {
    bucket: "office-email-manage",
    maxRequests: 60,
    windowMs: 5 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const perm = await assertOfficePermission(supabase, user, "email:manage");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Akses manajemen email ditolak." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = (await request.json()) as Partial<{
      folder: OfficeEmailFolder;
      isRead: boolean;
      isStarred: boolean;
    }>;

    const updated = await patchOfficeEmailMessage(supabase, id, body);
    if (!updated) {
      return NextResponse.json(
        { ok: false, error: "Pesan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, message: updated });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal memperbarui email.",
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
    bucket: "office-email-delete",
    maxRequests: 60,
    windowMs: 5 * 60 * 1000,
  });
  if (blocked) return blocked;

  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
      );
    }

    const perm = await assertOfficePermission(supabase, user, "email:manage");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Akses hapus email ditolak." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    await removeOfficeEmailMessage(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal menghapus email.",
      },
      { status: 500 }
    );
  }
}
