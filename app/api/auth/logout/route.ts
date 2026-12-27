import { NextResponse } from "next/server";
import {
  OFFICE_REMEMBER_COOKIE,
  createSupabaseServerClient,
} from "@/lib/supabase-auth";

export async function POST() {
  try {
    const { supabase, cookieStore } = await createSupabaseServerClient();
    await supabase.auth.signOut();

    cookieStore.set(OFFICE_REMEMBER_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Gagal mengakhiri sesi.",
      },
      { status: 500 }
    );
  }
}
