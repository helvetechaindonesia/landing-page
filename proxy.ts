import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const OFFICE_REMEMBER_COOKIE = "hv_office_remember";
const SHORT_MAX_AGE = 60 * 60 * 24;
const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;

function extractSubdomain(hostname: string): string | null {
  const clean = hostname.split(":")[0].toLowerCase().trim();
  if (!clean || clean === "localhost" || /^\d+\.\d+\.\d+\.\d+$/.test(clean)) {
    return null;
  }

  // Local dev subdomains: e.g. office.localhost, safron.localhost, anise.localhost
  if (clean.endsWith(".localhost")) {
    const sub = clean.slice(0, -".localhost".length);
    return sub && !sub.includes(".") ? sub : null;
  }

  // Production subdomains: e.g. office.helvetecha.com, safron.helvetecha.com
  const parts = clean.split(".");
  if (parts.length >= 3) {
    const sub = parts[0];
    if (sub && sub !== "www") return sub;
  }

  return null;
}

export async function proxy(request: NextRequest) {
  const hostHeader = request.headers.get("host") || "";
  const subdomain = extractSubdomain(hostHeader);
  const { pathname } = request.nextUrl;

  // Allow API routes & static assets directly without redirect/rewrite loops
  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/images") ||
    pathname.startsWith("/videos") ||
    pathname.startsWith("/uploads")
  ) {
    return NextResponse.next();
  }

  // 1. PRODUCT LANDING SUBDOMAINS (safron.localhost, anise.localhost, clove.localhost, kardamom.localhost, cinnamon.localhost, etc.)
  if (subdomain && subdomain !== "office") {
    // Allow legal pages and direct /p/* paths cleanly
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

  // 2. OFFICE SUBDOMAIN & /office ROUTES (Protected by Supabase SSR Auth Cookies)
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
    isAuthenticated = Boolean(user);
  }

  const applyRefreshedCookies = (res: NextResponse) => {
    refreshedCookies.forEach(({ name, value, options }) => {
      res.cookies.set(name, value, options);
    });
    return res;
  };

  if (!isAuthenticated && !isLoginPage) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = isOfficeSubdomain ? "/login" : "/office/login";
    const intended = isOfficeSubdomain ? pathname : internalPath;
    if (intended && intended !== "/" && intended !== "/office") {
      loginUrl.searchParams.set("next", intended);
    } else {
      loginUrl.searchParams.delete("next");
    }
    return applyRefreshedCookies(NextResponse.redirect(loginUrl));
  }

  if (isAuthenticated && isLoginPage) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = isOfficeSubdomain ? "/" : "/office";
    homeUrl.searchParams.delete("next");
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
