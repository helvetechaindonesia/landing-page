import { NextResponse } from "next/server";
import { getAuthenticatedOfficeClient } from "@/database/server";
import { guardApiRequest } from "@/services/api-guard.service";
import { sendOfficeEmailMessage } from "@/services/email-inbox.service";
import { assertOfficePermission } from "@/services/rbac.service";

export async function POST(request: Request) {
  const blocked = guardApiRequest(request, {
    bucket: "office-email-send",
    maxRequests: 15,
    windowMs: 10 * 60 * 1000,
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

    const perm = await assertOfficePermission(supabase, user, "email:send");
    if (!perm.allowed) {
      return NextResponse.json(
        { ok: false, error: perm.error || "Akses kirim email ditolak." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as {
      to?: string;
      subject?: string;
      bodyText?: string;
      inReplyTo?: string;
    };

    const actor = {
      name:
        (user.user_metadata?.full_name as string | undefined) ||
        user.email ||
        "Helvetecha Office",
      email: user.email || "support@helvetecha.tech",
    };

    const result = await sendOfficeEmailMessage(supabase, actor, {
      to: body.to || "",
      subject: body.subject || "",
      bodyText: body.bodyText || "",
      inReplyTo: body.inReplyTo,
    });

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ok: true,
      provider: result.provider,
      messageId: result.messageId,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Gagal mengirim email.",
      },
      { status: 500 }
    );
  }
}
