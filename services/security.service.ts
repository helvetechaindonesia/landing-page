import crypto from "node:crypto";

/**
 * Constant-time string comparison using SHA-256 digests so neither content nor length
 * leaks timing side channels (NIST SP 800-63B / OWASP ASVS V2/V6).
 */
export function timingSafeStringEqual(
  a?: string | null,
  b?: string | null
): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length === 0 || b.length === 0) return false;
  const digestA = crypto.createHash("sha256").update(a, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

/**
 * Verifies an HMAC-SHA256 webhook signature over `${timestamp}.${rawBody}` with
 * replay-window enforcement (default 5 minutes).
 */
export function verifyHmacWebhookSignature(opts: {
  rawBody: string;
  signatureHeader?: string | null;
  timestampHeader?: string | null;
  secret?: string | null;
  maxSkewSeconds?: number;
  nowMs?: number;
}): { valid: boolean; reason?: string } {
  const secret = (opts.secret || "").trim();
  const sigRaw = (opts.signatureHeader || "").trim();
  const tsRaw = (opts.timestampHeader || "").trim();

  if (!secret || !sigRaw || !tsRaw) {
    return { valid: false, reason: "Signature atau timestamp webhook tidak lengkap." };
  }

  const tsNum = Number(tsRaw);
  if (!Number.isFinite(tsNum) || tsNum <= 0) {
    return { valid: false, reason: "Format timestamp webhook tidak valid." };
  }

  const tsMs = tsNum > 1e12 ? tsNum : tsNum * 1000;
  const nowMs = opts.nowMs ?? Date.now();
  const maxSkewMs = (opts.maxSkewSeconds ?? 300) * 1000;

  if (Math.abs(nowMs - tsMs) > maxSkewMs) {
    return { valid: false, reason: "Timestamp webhook kedaluwarsa (replay guard)." };
  }

  const cleanSig = sigRaw.replace(/^sha256=/i, "").toLowerCase();
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${tsRaw}.${opts.rawBody}`, "utf8")
    .digest("hex");

  if (!timingSafeStringEqual(cleanSig, expected)) {
    return { valid: false, reason: "Signature HMAC webhook tidak valid." };
  }

  return { valid: true };
}

/**
 * Sliding-window in-memory rate limiter for serverless isolates (complements edge WAF
 * and DB-backed OTP attempt lockouts).
 */
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();
const MAX_BUCKET_ENTRIES = 2000;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  nowMs = Date.now()
): RateLimitResult {
  const cutoff = nowMs - windowMs;
  let bucket = rateBuckets.get(key);
  if (!bucket) {
    if (rateBuckets.size >= MAX_BUCKET_ENTRIES) {
      const oldestKey = rateBuckets.keys().next().value;
      if (oldestKey) rateBuckets.delete(oldestKey);
    }
    bucket = { timestamps: [] };
    rateBuckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] ?? nowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - nowMs) / 1000)
    );
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  bucket.timestamps.push(nowMs);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitStore(): void {
  rateBuckets.clear();
}

export function getClientIp(request: Request): string {
  const headers = request.headers;
  const candidates = [
    headers.get("cf-connecting-ip"),
    headers.get("x-vercel-forwarded-for"),
    headers.get("x-real-ip"),
    headers.get("x-forwarded-for"),
  ];
  for (const raw of candidates) {
    if (raw && raw.trim()) {
      const first = raw.split(",")[0]?.trim();
      if (first) return first.slice(0, 64);
    }
  }
  return "unknown";
}

function normalizeHost(rawHost: string): string {
  return rawHost.trim().toLowerCase().replace(/:\d+$/, "");
}

export function isTrustedHost(rawHost?: string | null): boolean {
  if (!rawHost) return false;
  const host = normalizeHost(rawHost);
  if (!host || host.length > 253) return false;
  if (!/^[a-z0-9.-]+$/.test(host)) return false;

  const rootDomain = (process.env.VERCEL_ROOT_DOMAIN || "helvetecha.tech")
    .trim()
    .toLowerCase();

  if (host === rootDomain || host.endsWith(`.${rootDomain}`)) return true;
  if (host === "localhost" || host.endsWith(".localhost")) return true;
  if (host === "127.0.0.1") return true;
  if (host.endsWith(".vercel.app")) return true;

  return false;
}

/**
 * CSRF protection via Fetch Metadata + Origin/Host verification on state-mutating endpoints.
 */
export function verifyTrustedOrigin(request: Request): {
  ok: boolean;
  reason?: string;
} {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return { ok: true };
  }

  const secFetchSite = (request.headers.get("sec-fetch-site") || "").toLowerCase();
  if (secFetchSite === "cross-site") {
    return {
      ok: false,
      reason: "Permintaan cross-site ditolak oleh proteksi CSRF.",
    };
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const parsed = new URL(origin);
      if (!isTrustedHost(parsed.host)) {
        return {
          ok: false,
          reason: "Origin permintaan tidak termasuk domain resmi Helvetecha.",
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: "Header Origin tidak valid." };
    }
  }

  const referer = request.headers.get("referer");
  if (referer) {
    try {
      const parsed = new URL(referer);
      if (!isTrustedHost(parsed.host)) {
        return {
          ok: false,
          reason: "Referer permintaan tidak termasuk domain resmi Helvetecha.",
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, reason: "Header Referer tidak valid." };
    }
  }

  // Non-browser or same-origin callers without Origin/Referer must still present a valid Host
  const host = request.headers.get("host");
  if (host && !isTrustedHost(host)) {
    return { ok: false, reason: "Host header tidak dipercaya." };
  }

  return { ok: true };
}

const COMMON_BREACHED_PASSWORDS = new Set([
  "password",
  "password123",
  "12345678",
  "123456789",
  "1234567890",
  "qwerty123",
  "qwertyuiop",
  "admin123",
  "admin1234",
  "welcome1",
  "letmein123",
  "helvetecha",
  "helvetecha123",
  "iloveyou",
  "abc12345",
]);

export function validateStrongPassword(password: string): {
  valid: boolean;
  error?: string;
} {
  if (!password || password.length < 8) {
    return {
      valid: false,
      error: "Kata sandi minimal terdiri dari 8 karakter.",
    };
  }
  if (password.length > 128) {
    return {
      valid: false,
      error: "Kata sandi maksimal 128 karakter.",
    };
  }
  const lower = password.trim().toLowerCase();
  if (COMMON_BREACHED_PASSWORDS.has(lower)) {
    return {
      valid: false,
      error:
        "Kata sandi terlalu umum atau masuk daftar kata sandi bocor. Gunakan kombinasi unik.",
    };
  }
  if (/^(.)\1+$/.test(password)) {
    return {
      valid: false,
      error: "Kata sandi tidak boleh terdiri dari karakter yang sama berulang.",
    };
  }
  if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
    return {
      valid: false,
      error: "Kata sandi harus mengandung kombinasi huruf dan angka.",
    };
  }
  return { valid: true };
}

export function hasHeaderInjection(value?: string | null): boolean {
  if (!value) return false;
  return /[\r\n\0]/.test(value);
}

export function isSafePublicUrl(url?: string | null): boolean {
  const clean = (url || "").trim();
  if (!clean) return true;
  if (clean.startsWith("/") && !clean.startsWith("//")) return true;
  try {
    const parsed = new URL(clean);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export interface SecurityEventInput {
  event: string;
  severity: "info" | "warn" | "high";
  ip?: string;
  actor?: string;
  path?: string;
  detail?: string;
}

/**
 * Emits structured JSON security telemetry without ever logging secrets, OTPs, or passwords.
 */
export function logSecurityEvent(input: SecurityEventInput): void {
  const payload = {
    ts: new Date().toISOString(),
    channel: "helvetecha_security",
    event: input.event,
    severity: input.severity,
    ip: input.ip || "unknown",
    actor: input.actor ? input.actor.slice(0, 80) : undefined,
    path: input.path,
    detail: input.detail ? input.detail.slice(0, 200) : undefined,
  };
  if (input.severity === "high") {
    console.error(JSON.stringify(payload));
  } else if (input.severity === "warn") {
    console.warn(JSON.stringify(payload));
  } else {
    console.info(JSON.stringify(payload));
  }
}
