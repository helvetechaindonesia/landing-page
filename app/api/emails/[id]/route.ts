import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import type { OfficeEmailFolder } from "@/domain/types";
import {
  patchOfficeEmailMessage,
  removeOfficeEmailMessage,
} from "@/services/email-inbox.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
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
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { supabase, user, sessionReplaced } =
      await getAuthenticatedOfficeClient();
    if (!user) {
      return NextResponse.json(
        { ok: false, sessionReplaced, error: "Akses ditolak." },
        { status: 401 }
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
