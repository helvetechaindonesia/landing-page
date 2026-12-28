import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { DB_TABLES } from "./tables";

export { createStatelessServerClient } from "./stateless";

export const OFFICE_REMEMBER_COOKIE = "hv_office_remember";
export const OFFICE_DEVICE_COOKIE = "hv_office_device_token";
export const OFFICE_SESSION_SHORT_MAX_AGE = 60 * 60 * 24; // 24 jam sesi otomatis
export const OFFICE_SESSION_REMEMBER_MAX_AGE = 60 * 60 * 24 * 30; // 30 hari (Ingat Saya)

export async function createCookieServerClient(opts?: {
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
          // Safe no-op in read-only Server Component renders; proxy.ts handles cookie refresh.
        }
      },
    },
  });

  return { supabase, rememberMe, cookieStore };
}

export async function getAuthenticatedOfficeClient() {
  const { supabase, rememberMe, cookieStore } =
    await createCookieServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      session: null,
      rememberMe,
      cookieStore,
      sessionReplaced: false,
      deviceSession: null as {
        session_token: string;
        device_label: string;
        logged_in_at: string;
      } | null,
    };
  }

  // Single-device session validation
  const deviceCookie = cookieStore.get(OFFICE_DEVICE_COOKIE)?.value || "";
  const { data: activeDevice } = await supabase
    .from(DB_TABLES.USER_SESSIONS)
    .select("session_token, device_label, logged_in_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (activeDevice && activeDevice.session_token !== deviceCookie) {
    // Another device signed in with this account -> invalidate old session immediately
    await supabase.auth.signOut({ scope: "local" });
    try {
      cookieStore.set(OFFICE_DEVICE_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
      cookieStore.set(OFFICE_REMEMBER_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
    } catch {
      // Safe no-op in read-only context
    }
    return {
      supabase,
      user: null,
      session: null,
      rememberMe,
      cookieStore,
      sessionReplaced: true,
      deviceSession: null,
    };
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  return {
    supabase,
    user,
    session,
    rememberMe,
    cookieStore,
    sessionReplaced: false,
    deviceSession: activeDevice ?? null,
  };
}
