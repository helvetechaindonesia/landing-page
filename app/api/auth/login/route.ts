import { NextResponse } from "next/server";
import {
  OFFICE_REMEMBER_COOKIE,
  OFFICE_SESSION_REMEMBER_MAX_AGE,
  OFFICE_SESSION_SHORT_MAX_AGE,
  createSupabaseServerClient,
} from "@/lib/supabase-auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const rememberMe = Boolean(body.rememberMe);

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: "Email dan kata sandi wajib diisi." },
        { status: 400 }
      );
    }

    const { supabase, cookieStore } = await createSupabaseServerClient({
      rememberMe,
    });

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user || !data.session) {
      return NextResponse.json(
        {
          ok: false,
          error: "Email atau kata sandi tidak sesuai. Silakan periksa kembali.",
        },
        { status: 401 }
      );
    }

    const maxAge = rememberMe
      ? OFFICE_SESSION_REMEMBER_MAX_AGE
      : OFFICE_SESSION_SHORT_MAX_AGE;

    cookieStore.set(OFFICE_REMEMBER_COOKIE, rememberMe ? "1" : "0", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge,
    });

    // Record login audit entry (best-effort)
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

    const actorName =
      (data.user.user_metadata?.full_name as string | undefined) ||
      data.user.email ||
      "Admin Helvetecha";

    await supabase.from("activity_logs").insert({
      id: `act-login-${Date.now()}`,
      timestamp_label: tsLabel,
      actor: actorName,
      module: "Keamanan & Sesi",
      summary: rememberMe
        ? `Masuk ke Helvetecha Office (Ingat Saya · 30 hari · ${email})`
        : `Masuk ke Helvetecha Office (Sesi otomatis · ${email})`,
      created_at: now.toISOString(),
    });

    return NextResponse.json({
      ok: true,
      user: {
        id: data.user.id,
        email: data.user.email,
        fullName: actorName,
        role:
          (data.user.user_metadata?.role as string | undefined) ||
          "Administrator",
      },
      session: {
        expiresAt: data.session.expires_at
          ? new Date(data.session.expires_at * 1000).toISOString()
          : null,
        rememberMe,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kendala saat memproses login.",
      },
      { status: 500 }
    );
  }
}
