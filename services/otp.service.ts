import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { VerificationPurpose } from "@/domain/types";
import { recordSystemEmail } from "@/repositories/email.repository";
import {
  checkVerificationCode,
  storeVerificationCode,
} from "@/repositories/otp.repository";
import {
  buildOtpEmailContent,
  sendTransactionalEmail,
} from "./email-transport.service";

const OTP_EXPIRY_MINUTES = 10;

export function generateSixDigitCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtpCode(
  email: string,
  purpose: VerificationPurpose,
  code: string
): string {
  const secret =
    process.env.OTP_SECRET ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    "helvetecha-otp-salt";
  return crypto
    .createHash("sha256")
    .update(`${secret}:${email.trim().toLowerCase()}:${purpose}:${code.trim()}`)
    .digest("hex");
}

export function maskEmailAddress(email: string): string {
  const clean = email.trim();
  const [local, domain] = clean.split("@");
  if (!local || !domain) return clean;
  if (local.length <= 2) return `${local[0] || "*"}***@${domain}`;
  return `${local.slice(0, 2)}***${local.slice(-1)}@${domain}`;
}

const PURPOSE_COPY: Record<
  VerificationPurpose,
  { title: string; instruction: string }
> = {
  login_2fa: {
    title: "Kode Verifikasi Masuk (2FA)",
    instruction:
      "Masukkan kode 6 digit berikut untuk menyelesaikan proses masuk ke akun Helvetecha Office Anda:",
  },
  password_reset: {
    title: "Kode Reset Kata Sandi",
    instruction:
      "Kami menerima permintaan pengaturan ulang kata sandi akun Helvetecha Office Anda. Masukkan kode 6 digit berikut:",
  },
  user_email_verify: {
    title: "Verifikasi Alamat Email Akun Baru",
    instruction:
      "Administrator Helvetecha Office sedang mendaftarkan alamat email ini sebagai akun tim baru. Masukkan kode 6 digit berikut untuk memvalidasi email Anda:",
  },
};

export interface IssuedChallengeResult {
  ok: boolean;
  challengeId?: string;
  maskedEmail?: string;
  expiresInMinutes?: number;
  deliveryMode?: "resend" | "smtp" | "cloudflare" | "dev_outbox";
  devCode?: string;
  error?: string;
}

export async function issueOtpChallenge(
  supabase: SupabaseClient,
  input: {
    email: string;
    purpose: VerificationPurpose;
    recipientName?: string;
    payload?: Record<string, unknown>;
  }
): Promise<IssuedChallengeResult> {
  const email = input.email.trim().toLowerCase();
  const code = generateSixDigitCode();
  const challengeId = `otp-${input.purpose}-${crypto.randomUUID()}`;
  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  ).toISOString();

  await storeVerificationCode(supabase, {
    id: challengeId,
    email,
    purpose: input.purpose,
    codeHash: hashOtpCode(email, input.purpose, code),
    payload: input.payload ?? {},
    expiresAt,
  });

  const copy = PURPOSE_COPY[input.purpose];
  const mail = buildOtpEmailContent({
    recipientName: input.recipientName,
    code,
    title: copy.title,
    instruction: copy.instruction,
    expiresMinutes: OTP_EXPIRY_MINUTES,
  });

  const sent = await sendTransactionalEmail({
    to: email,
    subject: mail.subject,
    text: mail.text,
    html: mail.html,
  });

  if (!sent.ok) {
    return {
      ok: false,
      error: sent.error || "Gagal mengirim email kode verifikasi.",
    };
  }

  // Record outgoing verification email into Office mailbox log (non-blocking best-effort)
  try {
    await recordSystemEmail(supabase, {
      id: `mail-otp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      folder: "sent",
      fromName: "Helvetecha Office Security",
      fromEmail: sent.fromAddress,
      toEmail: email,
      subject: mail.subject,
      bodyText:
        sent.provider === "dev_outbox"
          ? mail.text
          : `Kode verifikasi (${input.purpose}) telah dikirim ke ${maskEmailAddress(email)} via ${sent.provider.toUpperCase()}.`,
      bodyHtml: sent.provider === "dev_outbox" ? mail.html : "",
      source: sent.provider === "dev_outbox" ? "dev_outbox" : "system_otp",
      messageId: sent.messageId,
      sentBy: "System",
    });
  } catch {
    // Non-critical audit mirror
  }

  return {
    ok: true,
    challengeId,
    maskedEmail: maskEmailAddress(email),
    expiresInMinutes: OTP_EXPIRY_MINUTES,
    deliveryMode: sent.provider,
    // Only expose devCode when running locally without SMTP/Resend credentials configured
    ...(sent.provider === "dev_outbox" && process.env.NODE_ENV !== "production"
      ? { devCode: code }
      : {}),
  };
}

export async function verifyOtpChallenge(
  supabase: SupabaseClient,
  input: {
    challengeId?: string | null;
    email: string;
    purpose: VerificationPurpose;
    code: string;
    consume?: boolean;
  }
) {
  const email = input.email.trim().toLowerCase();
  const cleanCode = input.code.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(cleanCode)) {
    return {
      valid: false,
      reason: "Kode verifikasi harus terdiri dari 6 angka.",
      payload: {} as Record<string, unknown>,
    };
  }

  return checkVerificationCode(supabase, {
    id: input.challengeId ?? "",
    email,
    purpose: input.purpose,
    codeHash: hashOtpCode(email, input.purpose, cleanCode),
    consume: input.consume ?? true,
  });
}
