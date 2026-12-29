import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { verifyMediaMagicBytes } from "@/services/media.service";
import { roleHasPermission } from "@/services/rbac.service";
import {
  checkRateLimit,
  hasHeaderInjection,
  isSafePublicUrl,
  isTrustedHost,
  resetRateLimitStore,
  timingSafeStringEqual,
  validateStrongPassword,
  verifyHmacWebhookSignature,
  verifyTrustedOrigin,
} from "@/services/security.service";

const projectRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);

describe("enterprise security hardening suite", () => {
  it("compares secrets in constant time without leaking mismatches or empty values", () => {
    assert.equal(timingSafeStringEqual("super-secret-token", "super-secret-token"), true);
    assert.equal(timingSafeStringEqual("super-secret-token", "super-secret-tokeN"), false);
    assert.equal(timingSafeStringEqual("short", "longer-secret"), false);
    assert.equal(timingSafeStringEqual("", ""), false);
    assert.equal(timingSafeStringEqual(null, "abc"), false);
  });

  it("verifies HMAC-SHA256 webhook signatures and rejects expired replay timestamps", () => {
    const secret = "whsec_helvetecha_test_key";
    const rawBody = JSON.stringify({ fromEmail: "client@example.com", subject: "Hello" });
    const now = 1_798_500_000_000;
    const validTs = String(Math.floor(now / 1000));
    const sig = crypto
      .createHmac("sha256", secret)
      .update(`${validTs}.${rawBody}`, "utf8")
      .digest("hex");

    const ok = verifyHmacWebhookSignature({
      rawBody,
      signatureHeader: `sha256=${sig}`,
      timestampHeader: validTs,
      secret,
      nowMs: now,
    });
    assert.equal(ok.valid, true);

    const tampered = verifyHmacWebhookSignature({
      rawBody: rawBody + " ",
      signatureHeader: `sha256=${sig}`,
      timestampHeader: validTs,
      secret,
      nowMs: now,
    });
    assert.equal(tampered.valid, false);

    const expiredTs = String(Math.floor(now / 1000) - 600);
    const expiredSig = crypto
      .createHmac("sha256", secret)
      .update(`${expiredTs}.${rawBody}`, "utf8")
      .digest("hex");
    const replay = verifyHmacWebhookSignature({
      rawBody,
      signatureHeader: expiredSig,
      timestampHeader: expiredTs,
      secret,
      nowMs: now,
    });
    assert.equal(replay.valid, false);
  });

  it("enforces sliding-window rate limits and resets after window expiration", () => {
    resetRateLimitStore();
    const baseNow = 1_798_500_000_000;
    assert.equal(checkRateLimit("login:1.2.3.4", 3, 60_000, baseNow).allowed, true);
    assert.equal(checkRateLimit("login:1.2.3.4", 3, 60_000, baseNow + 1000).allowed, true);
    assert.equal(checkRateLimit("login:1.2.3.4", 3, 60_000, baseNow + 2000).allowed, true);

    const blocked = checkRateLimit("login:1.2.3.4", 3, 60_000, baseNow + 3000);
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds > 0);

    const afterWindow = checkRateLimit("login:1.2.3.4", 3, 60_000, baseNow + 65_000);
    assert.equal(afterWindow.allowed, true);
    resetRateLimitStore();
  });

  it("blocks untrusted Host headers and cross-site CSRF origins while allowing official domains", () => {
    assert.equal(isTrustedHost("helvetecha.tech"), true);
    assert.equal(isTrustedHost("office.helvetecha.tech"), true);
    assert.equal(isTrustedHost("safron.helvetecha.tech"), true);
    assert.equal(isTrustedHost("localhost:3000"), true);
    assert.equal(isTrustedHost("evil-attacker.com"), false);
    assert.equal(isTrustedHost("helvetecha.tech.evil.com"), false);
    assert.equal(isTrustedHost("bad host\r\nX-Injected: 1"), false);

    const goodReq = new Request("https://office.helvetecha.tech/api/cms", {
      method: "POST",
      headers: {
        origin: "https://office.helvetecha.tech",
        "sec-fetch-site": "same-origin",
      },
    });
    assert.equal(verifyTrustedOrigin(goodReq).ok, true);

    const evilOriginReq = new Request("https://office.helvetecha.tech/api/cms", {
      method: "POST",
      headers: {
        origin: "https://phishing-site.example",
        "sec-fetch-site": "cross-site",
      },
    });
    assert.equal(verifyTrustedOrigin(evilOriginReq).ok, false);
  });

  it("verifies binary magic bytes and rejects disguised files", () => {
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
    assert.equal(verifyMediaMagicBytes(validPng, ".png").valid, true);

    const fakePngHtml = Buffer.from("<html><script>alert(1)</script></html>");
    assert.equal(verifyMediaMagicBytes(fakePngHtml, ".png").valid, false);

    const validPdf = Buffer.from("%PDF-1.7\n1 0 obj");
    assert.equal(verifyMediaMagicBytes(validPdf, ".pdf").valid, true);
    assert.equal(verifyMediaMagicBytes(Buffer.from("MZ\x90\x00exe"), ".pdf").valid, false);

    const validWebp = Buffer.from("RIFF\x24\x00\x00\x00WEBPVP8 ");
    assert.equal(verifyMediaMagicBytes(validWebp, ".webp").valid, true);

    const validMp4 = Buffer.from([0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
    assert.equal(verifyMediaMagicBytes(validMp4, ".mp4").valid, true);
  });

  it("enforces strict RBAC matrix isolating destructive & team admin actions to Owner", () => {
    assert.equal(roleHasPermission("Owner", "user:manage"), true);
    assert.equal(roleHasPermission("Owner", "cms:reset"), true);

    assert.equal(roleHasPermission("Product", "user:manage"), false);
    assert.equal(roleHasPermission("Market", "user:manage"), false);
    assert.equal(roleHasPermission("Finance", "user:manage"), false);
    assert.equal(roleHasPermission("Product", "cms:reset"), false);

    assert.equal(roleHasPermission("Product", "cms:write"), true);
    assert.equal(roleHasPermission("Market", "email:send"), true);
  });

  it("enforces strong password rules, CRLF header injection guard, and safe public URLs", () => {
    assert.equal(validateStrongPassword("password123").valid, false);
    assert.equal(validateStrongPassword("12345678").valid, false);
    assert.equal(validateStrongPassword("abcdefgh").valid, false);
    assert.equal(validateStrongPassword("Helvetecha!2026").valid, true);

    assert.equal(hasHeaderInjection("Normal Subject"), false);
    assert.equal(hasHeaderInjection("Injected\r\nBcc: attacker@evil.com"), true);

    assert.equal(isSafePublicUrl("/images/hero_tailor_transparent.webp"), true);
    assert.equal(isSafePublicUrl("https://helvetecha.tech/privacy"), true);
    assert.equal(isSafePublicUrl("javascript:alert(1)"), false);
    assert.equal(isSafePublicUrl("//evil.com/phish"), false);
  });

  it("verifies next.config.ts security headers and RFC 9116 security.txt presence", () => {
    const nextConfig = fs.readFileSync(path.join(projectRoot, "next.config.ts"), "utf8");
    for (const header of [
      "Strict-Transport-Security",
      "Content-Security-Policy",
      "X-Frame-Options",
      "X-Content-Type-Options",
      "Referrer-Policy",
      "Permissions-Policy",
      "Cross-Origin-Opener-Policy",
      "Cross-Origin-Resource-Policy",
    ]) {
      assert.ok(nextConfig.includes(header), `Missing security header in next.config.ts: ${header}`);
    }

    const secTxtPath = path.join(projectRoot, "public", ".well-known", "security.txt");
    assert.ok(fs.existsSync(secTxtPath), "Missing public/.well-known/security.txt");
    const secTxt = fs.readFileSync(secTxtPath, "utf8");
    assert.ok(secTxt.includes("Contact: mailto:support@helvetecha.tech"));
    assert.ok(secTxt.includes("Expires:"));
  });
});
