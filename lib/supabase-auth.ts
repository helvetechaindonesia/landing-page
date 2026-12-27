import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export const OFFICE_REMEMBER_COOKIE = "hv_office_remember";
export const OFFICE_SESSION_SHORT_MAX_AGE = 60 * 60 * 24; // 24 jam sesi otomatis
export const OFFICE_SESSION_REMEMBER_MAX_AGE = 60 * 60 * 24 * 30; // 30 hari (Ingat Saya)

export async function createSupabaseServerClient(opts?: {
  rememberMe?: boolean;
}) {
  const cookieStore = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  const rememberMe =
    opts?.rememberMe ??
    cookieStore.get(OFFICE_REMEMBER_COOKIE)?.value === "1";

  const targetMaxAge = rememberMe
    ? OFFICE_SESSION_REMEMBER_MAX_AGE
    : OFFICE_SESSION_SHORT_MAX_AGE;

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            const isClearing = !value || options?.maxAge === 0;
            cookieStore.set(name, value, {
              ...options,
              httpOnly: true,
              sameSite: "lax",
              secure: process.env.NODE_ENV === "production",
              path: "/",
              maxAge: isClearing ? 0 : targetMaxAge,
            });
          });
        } catch {
          // Called from a read-only Server Component context; proxy.ts handles cookie refresh.
        }
      },
    },
  });

  return { supabase, rememberMe, cookieStore };
}

export async function getAuthenticatedOfficeUser() {
  const { supabase, rememberMe } = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null, session: null, rememberMe };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return { supabase, user, session, rememberMe };
}
