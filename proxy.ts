import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isTrustedHost } from "@/services/security.service";

const OFFICE_REMEMBER_COOKIE = "hv_office_remember";
const OFFICE_DEVICE_COOKIE = "hv_office_device_token";
const SHORT_MAX_AGE = 60 * 60 * 24;
const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;

function extractSubdomain(hostname: string): string | null {
  const clean = hostname.split(":")[0].toLowerCase().trim();
  if (
    !clean ||
    clean === "localhost" ||
    clean.endsWith(".vercel.app") ||
    /^\d+\.\d+\.\d+\.\d+$/.test(clean)
  ) {
    return null;
  }

  if (clean.endsWith(".localhost")) {
    const sub = clean.slice(0, -".localhost".length);
    return sub && !sub.includes(".") ? sub : null;
  }

  const parts = clean.split(".");
  if (parts.length >= 3) {
    const sub = parts[0];
    if (sub && sub !== "www") return sub;
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host") || "";
  if (hostHeader && !isTrustedHost(hostHeader)) {
    return new NextResponse("Invalid Host Header", { status: 400 });
  }
  const subdomain = extractSubdomain(hostHeader);
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/uploads") ||
    pathname.startsWith("/.well-known") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest" ||
    pathname === "/opengraph-image" ||
    pathname === "/twitter-image" ||
    pathname === "/icon" ||
    pathname === "/apple-icon"
  ) {
    return NextResponse.next();
  }

  // 1. Product landing subdomains
  if (subdomain && subdomain !== "office") {
    if (
      pathname.startsWith("/p/") ||
      pathname === "/privacy" ||
      pathname === "/terms" ||
      pathname === "/sla" ||
      pathname === "/about"
    ) {
      return NextResponse.next();
    }

    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname =
      pathname === "/" ? `/p/${subdomain}` : `/p/${subdomain}${pathname}`;
    return NextResponse.rewrite(rewriteUrl);
  }

  // 2. Office subdomain & /office routes (Protected by Supabase Auth + Single-Device Guard)
  const isOfficeSubdomain = subdomain === "office";
  const isOfficeRoute = isOfficeSubdomain || pathname.startsWith("/office");
  if (!isOfficeRoute) {
    return NextResponse.next();
  }

  const internalPath = isOfficeSubdomain
    ? pathname.startsWith("/office")
      ? pathname
      : pathname === "/"
        ? "/office"
        : `/office${pathname}`
    : pathname;

  const isLoginPage =
    internalPath === "/office/login" || internalPath.startsWith("/office/login/");

  const refreshedCookies: Array<{
    name: string;
    value: string;
    options?: Record<string, unknown>;
  }> = [];

  const rememberMe = request.cookies.get(OFFICE_REMEMBER_COOKIE)?.value === "1";
  const targetMaxAge = rememberMe ? REMEMBER_MAX_AGE : SHORT_MAX_AGE;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  let isAuthenticated = false;
  let sessionReplaced = false;

  if (supabaseUrl && supabaseAnonKey) {
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            const isClearing = !value || options?.maxAge === 0;
            refreshedCookies.push({
              name,
              value,
              options: {
                ...options,
                httpOnly: true,
                sameSite: "lax",
                secure: process.env.NODE_ENV === "production",
                path: "/",
                maxAge: isClearing ? 0 : targetMaxAge,
              },
            });
          });
        },
      },
    });

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // Single-device validation: verify this browser's device token matches latest login
      const deviceCookie = request.cookies.get(OFFICE_DEVICE_COOKIE)?.value || "";
      const { data: activeDevice } = await supabase
        .from("user_sessions")
        .select("session_token")
        .eq("user_id", user.id)
        .maybeSingle();

      if (activeDevice && activeDevice.session_token !== deviceCookie) {
        sessionReplaced = true;
        isAuthenticated = false;
        await supabase.auth.signOut({ scope: "local" });
        refreshedCookies.push(
          {
            name: OFFICE_DEVICE_COOKIE,
            value: "",
            options: {
              httpOnly: true,
              sameSite: "lax",
              secure: process.env.NODE_ENV === "production",
              path: "/",
              maxAge: 0,
            },
          },
          {
            name: OFFICE_REMEMBER_COOKIE,
            value: "",
            options: {
              httpOnly: true,
              sameSite: "lax",
              secure: process.env.NODE_ENV === "production",
              path: "/",
              maxAge: 0,
            },
          }
        );
      } else {
        isAuthenticated = true;
      }
    }
  }

  const applyRefreshedCookies = (res: NextResponse) => {
    refreshedCookies.forEach(({ name, value, options }) => {
      res.cookies.set(name, value, options);
    });
    res.headers.set("Referrer-Policy", "no-referrer");
    res.headers.set("Cache-Control", "private, no-store, max-age=0");
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return res;
  };

  if (!isAuthenticated && !isLoginPage) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = isOfficeSubdomain ? "/login" : "/office/login";
    if (sessionReplaced) {
      loginUrl.searchParams.set("notice", "session_replaced");
      loginUrl.searchParams.delete("next");
    } else {
      const intended = isOfficeSubdomain ? pathname : internalPath;
      if (intended && intended !== "/" && intended !== "/office") {
        loginUrl.searchParams.set("next", intended);
      } else {
        loginUrl.searchParams.delete("next");
      }
    }
    return applyRefreshedCookies(NextResponse.redirect(loginUrl));
  }

  if (isAuthenticated && isLoginPage) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = isOfficeSubdomain ? "/" : "/office";
    homeUrl.searchParams.delete("next");
    homeUrl.searchParams.delete("notice");
    return applyRefreshedCookies(NextResponse.redirect(homeUrl));
  }

  if (isOfficeSubdomain && !pathname.startsWith("/office")) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = internalPath;
    return applyRefreshedCookies(NextResponse.rewrite(rewriteUrl));
  }

  return applyRefreshedCookies(NextResponse.next());
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|webm|ico)$).*)",
  ],
};
