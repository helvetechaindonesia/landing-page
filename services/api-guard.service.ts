import { NextResponse } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  logSecurityEvent,
  verifyTrustedOrigin,
} from "./security.service";

export interface ApiGuardOptions {
  bucket: string;
  maxRequests: number;
  windowMs: number;
  extraKey?: string;
  skipCsrf?: boolean;
}

/**
 * Enforces CSRF Origin verification and per-IP/bucket sliding-window rate limiting.
 * Returns a NextResponse (403/429) if blocked, or null if the request may proceed.
 */
export function guardApiRequest(
  request: Request,
  opts: ApiGuardOptions
): NextResponse | null {
  const ip = getClientIp(request);
  const path = new URL(request.url).pathname;

  if (!opts.skipCsrf) {
    const originCheck = verifyTrustedOrigin(request);
    if (!originCheck.ok) {
      logSecurityEvent({
        event: "csrf_origin_blocked",
        severity: "high",
        ip,
        path,
        detail: originCheck.reason,
      });
      return NextResponse.json(
        {
          ok: false,
          error:
            originCheck.reason ||
            "Permintaan ditolak oleh kebijakan keamanan origin (CSRF).",
        },
        { status: 403 }
      );
    }
  }

  const key = opts.extraKey
    ? `${opts.bucket}:${ip}:${opts.extraKey}`
    : `${opts.bucket}:${ip}`;
  const limit = checkRateLimit(key, opts.maxRequests, opts.windowMs);

  if (!limit.allowed) {
    logSecurityEvent({
      event: "rate_limit_exceeded",
      severity: "warn",
      ip,
      path,
      detail: `bucket=${opts.bucket} retryAfter=${limit.retryAfterSeconds}s`,
    });
    return NextResponse.json(
      {
        ok: false,
        error: `Terlalu banyak permintaan. Silakan coba lagi dalam ${limit.retryAfterSeconds} detik.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSeconds),
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return null;
}
