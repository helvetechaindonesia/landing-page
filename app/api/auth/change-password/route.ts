import { NextResponse } from "next/server";
import { getAuthenticatedOfficeUser } from "@/lib/supabase-auth";

export async function POST(request: Request) {
  try {
    const { supabase, user } = await getAuthenticatedOfficeUser();
    if (!user || !user.email) {
      return NextResponse.json(
        { ok: false, error: "Sesi login tidak valid. Silakan masuk ulang." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      currentPassword?: string;
      newPassword?: string;
    };

    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi lama dan baru wajib diisi." },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi baru minimal 8 karakter." },
        { status: 400 }
      );
    }

    // Verify current password before changing
    const { error: verifyErr } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: currentPassword,
    });

    if (verifyErr) {
      return NextResponse.json(
        { ok: false, error: "Kata sandi saat ini tidak sesuai." },
        { status: 400 }
      );
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateErr) {
      return NextResponse.json(
        { ok: false, error: updateErr.message },
        { status: 400 }
      );
    }

    const now = new Date();
    const tsLabel =
      now.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }) +
      " · " +
      now.toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
      });

    await supabase.from("activity_logs").insert({
      id: `act-pwd-${Date.now()}`,
      timestamp_label: tsLabel,
      actor:
        (user.user_metadata?.full_name as string | undefined) || user.email,
      module: "Keamanan & Sesi",
      summary: `Memperbarui kata sandi akun Office (${user.email})`,
      created_at: now.toISOString(),
    });

    return NextResponse.json({
      ok: true,
      message: "Kata sandi berhasil diperbarui.",
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui kata sandi.",
      },
      { status: 500 }
    );
  }
}
