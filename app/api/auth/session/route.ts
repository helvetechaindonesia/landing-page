import { NextResponse } from "next/server";
import { getAuthenticatedOfficeUser } from "@/lib/supabase-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { user, session, rememberMe } = await getAuthenticatedOfficeUser();

    if (!user) {
      return NextResponse.json(
        { authenticated: false, user: null, session: null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      {
        authenticated: true,
        user: {
          id: user.id,
          email: user.email || "",
          fullName:
            (user.user_metadata?.full_name as string | undefined) ||
            user.email ||
            "Admin Helvetecha",
          role:
            (user.user_metadata?.role as string | undefined) ||
            "Administrator",
          lastSignInAt: user.last_sign_in_at || null,
        },
        session: {
          expiresAt: session?.expires_at
            ? new Date(session.expires_at * 1000).toISOString()
            : null,
          rememberMe,
          maxAgeLabel: rememberMe ? "30 Hari (Ingat Saya)" : "24 Jam (Sesi Otomatis)",
          cookiePolicy: "HttpOnly · SameSite=Lax · Supabase JWT",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { authenticated: false, user: null, session: null },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
