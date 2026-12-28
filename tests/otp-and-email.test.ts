import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildOtpEmailContent,
  getEmailTransportStatus,
  isValidEmailSyntax,
  validateDeliverableEmail,
} from "@/services/email-transport.service";
import {
  generateSixDigitCode,
  hashOtpCode,
  maskEmailAddress,
} from "@/services/otp.service";

describe("otp & email-transport services", () => {
  it("generates strictly 6-digit numeric OTP codes", () => {
    for (let i = 0; i < 20; i++) {
      const code = generateSixDigitCode();
      assert.match(code, /^\d{6}$/);
    }
  });

  it("produces deterministic SHA-256 OTP hashes isolated by email and purpose", () => {
    const h1 = hashOtpCode("Angga@Helvetecha.tech", "login_2fa", "123456");
    const h2 = hashOtpCode("angga@helvetecha.tech", "login_2fa", "123456");
    const h3 = hashOtpCode("angga@helvetecha.tech", "password_reset", "123456");
    const h4 = hashOtpCode("angga@helvetecha.tech", "login_2fa", "654321");

    assert.equal(h1, h2);
    assert.notEqual(h1, h3);
    assert.notEqual(h1, h4);
    assert.equal(h1.length, 64);
  });

  it("masks email addresses for login OTP screens", () => {
    assert.equal(maskEmailAddress("angga@helvetecha.tech"), "an***a@helvetecha.tech");
    assert.equal(maskEmailAddress("ab@helvetecha.tech"), "a***@helvetecha.tech");
  });

  it("validates email syntax and rejects blocked disposable/fake domains", async () => {
    assert.equal(isValidEmailSyntax("angga@helvetecha.tech"), true);
    assert.equal(isValidEmailSyntax("not-an-email"), false);

    const badFormat = await validateDeliverableEmail("fiktif-tanpa-at");
    assert.equal(badFormat.valid, false);

    const fakeDomain = await validateDeliverableEmail("user@example.com");
    assert.equal(fakeDomain.valid, false);

    const disposable = await validateDeliverableEmail("fake@yopmail.com");
    assert.equal(disposable.valid, false);
  });

  it("builds formatted HTML and plain-text OTP email templates", () => {
    const mail = buildOtpEmailContent({
      recipientName: "Angga",
      code: "847291",
      title: "Kode Verifikasi Masuk (2FA)",
      instruction: "Masukkan kode berikut:",
      expiresMinutes: 10,
    });

    assert.ok(mail.subject.includes("847291"));
    assert.ok(mail.text.includes("847291"));
    assert.ok(mail.html.includes("847291"));
    assert.ok(mail.html.includes("PT Helvetecha Digital Solusi"));
  });

  it("reports helvetecha.tech transport status cleanly", () => {
    const status = getEmailTransportStatus();
    assert.equal(status.domain, "helvetecha.tech");
    assert.ok(
      ["resend", "smtp", "cloudflare", "dev_outbox"].includes(
        status.outboundProvider
      )
    );
  });

  it("activates cloudflare mail provider when gateway env vars are set", () => {
    const prevResend = process.env.RESEND_API_KEY;
    const prevSmtp = process.env.SMTP_HOST;
    const prevUrl = process.env.CLOUDFLARE_MAIL_GATEWAY_URL;
    const prevSecret = process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET;

    delete process.env.RESEND_API_KEY;
    delete process.env.SMTP_HOST;
    process.env.CLOUDFLARE_MAIL_GATEWAY_URL =
      "https://mail-gateway.helvetecha.tech";
    process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET = "test-secret";

    try {
      const status = getEmailTransportStatus();
      assert.equal(status.outboundProvider, "cloudflare");
      assert.equal(status.outboundConfigured, true);
    } finally {
      if (prevResend === undefined) delete process.env.RESEND_API_KEY;
      else process.env.RESEND_API_KEY = prevResend;
      if (prevSmtp === undefined) delete process.env.SMTP_HOST;
      else process.env.SMTP_HOST = prevSmtp;
      if (prevUrl === undefined) delete process.env.CLOUDFLARE_MAIL_GATEWAY_URL;
      else process.env.CLOUDFLARE_MAIL_GATEWAY_URL = prevUrl;
      if (prevSecret === undefined)
        delete process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET;
      else process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET = prevSecret;
    }
  });
});
