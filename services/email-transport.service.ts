import dns from "node:dns/promises";
import nodemailer from "nodemailer";
import type { EmailTransportStatus } from "@/domain/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailSyntax(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export async function validateDeliverableEmail(
  email: string
): Promise<{ valid: boolean; reason?: string }> {
  const clean = email.trim().toLowerCase();
  if (!isValidEmailSyntax(clean)) {
    return { valid: false, reason: "Format alamat email tidak valid." };
  }

  const domain = clean.split("@")[1];
  if (!domain) {
    return { valid: false, reason: "Domain email tidak ditemukan." };
  }

  // Reject obvious disposable/fake test domains
  const blockedDomains = new Set([
    "example.com",
    "example.org",
    "example.net",
    "test.com",
    "invalid",
    "localhost",
    "mailinator.com",
    "tempmail.com",
    "yopmail.com",
  ]);
  if (blockedDomains.has(domain)) {
    return {
      valid: false,
      reason: `Domain "${domain}" tidak diperbolehkan. Gunakan alamat email aktif yang valid.`,
    };
  }

  try {
    const mxRecords = await dns.resolveMx(domain);
    if (Array.isArray(mxRecords) && mxRecords.length > 0) {
      return { valid: true };
    }
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code || "";
    if (code === "ENOTFOUND" || code === "ENODATA" || code === "ESERVFAIL") {
      // Fallback check A/AAAA record only if MX is absent (RFC 5321)
      try {
        const aRecords = await dns.resolve4(domain);
        if (Array.isArray(aRecords) && aRecords.length > 0) {
          return { valid: true };
        }
      } catch {
        return {
          valid: false,
          reason: `Domain email "@${domain}" tidak ditemukan atau tidak menerima email (MX record tidak ada).`,
        };
      }
    }
    // If DNS lookup fails due to offline/sandbox environment, allow proceeding to OTP delivery check
  }

  return { valid: true };
}

export function getEmailTransportStatus(): EmailTransportStatus {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  const hasCloudflare = Boolean(
    process.env.CLOUDFLARE_MAIL_GATEWAY_URL?.trim() &&
      process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET?.trim()
  );

  const outboundProvider: EmailTransportStatus["outboundProvider"] = hasResend
    ? "resend"
    : hasSmtp
      ? "smtp"
      : hasCloudflare
        ? "cloudflare"
        : "dev_outbox";

  const fromAddress =
    process.env.EMAIL_FROM?.trim() ||
    process.env.SMTP_USER?.trim() ||
    "Helvetecha Office <noreply@helvetecha.tech>";

  return {
    outboundProvider,
    outboundConfigured: hasResend || hasSmtp || hasCloudflare,
    fromAddress,
    inboundWebhookConfigured: Boolean(process.env.EMAIL_INBOUND_SECRET?.trim()),
    domain: "helvetecha.tech",
  };
}

export interface SendEmailPayload {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
  inReplyTo?: string;
}

export interface SendEmailOutcome {
  ok: boolean;
  provider: "resend" | "smtp" | "cloudflare" | "dev_outbox";
  messageId: string | null;
  fromAddress: string;
  error?: string;
}

export async function sendTransactionalEmail(
  payload: SendEmailPayload
): Promise<SendEmailOutcome> {
  const status = getEmailTransportStatus();
  const fromAddress = status.fromAddress;

  // 1. Resend HTTP API (optional override for arbitrary external recipients)
  if (status.outboundProvider === "resend" && process.env.RESEND_API_KEY) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY.trim()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [payload.to],
          subject: payload.subject,
          text: payload.text,
          html: payload.html || undefined,
          reply_to: payload.replyTo || undefined,
        }),
      });

      const json = (await res.json()) as { id?: string; message?: string };
      if (!res.ok) {
        return {
          ok: false,
          provider: "resend",
          messageId: null,
          fromAddress,
          error: json.message || `Resend error (${res.status})`,
        };
      }

      return {
        ok: true,
        provider: "resend",
        messageId: json.id || null,
        fromAddress,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "resend",
        messageId: null,
        fromAddress,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menghubungi server Resend.",
      };
    }
  }

  // 2. Standard SMTP (Hostinger, Gmail App Password, Brevo, Zoho, cPanel)
  if (status.outboundProvider === "smtp") {
    try {
      const port = Number(process.env.SMTP_PORT || "465");
      const secure =
        process.env.SMTP_SECURE !== undefined
          ? process.env.SMTP_SECURE === "true"
          : port === 465;

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim(),
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER?.trim(),
          pass: process.env.SMTP_PASS?.trim(),
        },
      });

      const info = await transporter.sendMail({
        from: fromAddress,
        to: payload.to,
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
        replyTo: payload.replyTo,
        inReplyTo: payload.inReplyTo,
      });

      return {
        ok: true,
        provider: "smtp",
        messageId: info.messageId || null,
        fromAddress,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "smtp",
        messageId: null,
        fromAddress,
        error:
          err instanceof Error
            ? err.message
            : "Gagal mengirim email melalui server SMTP.",
      };
    }
  }

  // 3. Cloudflare Email Service Gateway Worker (mail-gateway.helvetecha.tech)
  if (
    status.outboundProvider === "cloudflare" &&
    process.env.CLOUDFLARE_MAIL_GATEWAY_URL &&
    process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET
  ) {
    try {
      const gatewayUrl = `${process.env.CLOUDFLARE_MAIL_GATEWAY_URL.trim().replace(/\/$/, "")}/send`;
      const res = await fetch(gatewayUrl, {
        method: "POST",
        headers: {
          "x-mail-gateway-secret": process.env.CLOUDFLARE_MAIL_GATEWAY_SECRET.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: payload.to,
          subject: payload.subject,
          text: payload.text,
          html: payload.html || undefined,
          replyTo: payload.replyTo || undefined,
          headers: payload.inReplyTo
            ? {
                "In-Reply-To": payload.inReplyTo,
                References: payload.inReplyTo,
              }
            : undefined,
        }),
      });

      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        messageId?: string | null;
        error?: string;
      };

      if (!res.ok || !json.ok) {
        const rawErr = json.error || `Cloudflare Mail error (${res.status})`;
        const isFreePlanLimit = /verified|destination|recipient/i.test(rawErr);
        return {
          ok: false,
          provider: "cloudflare",
          messageId: null,
          fromAddress,
          error: isFreePlanLimit
            ? `Pengiriman ke ${payload.to} ditolak Cloudflare Workers Free (khusus alamat tujuan terverifikasi). Verifikasi alamat tersebut di Cloudflare Email Routing, upgrade Workers Paid, atau tambahkan RESEND_API_KEY di .env.local.`
            : rawErr,
        };
      }

      return {
        ok: true,
        provider: "cloudflare",
        messageId: json.messageId || null,
        fromAddress,
      };
    } catch (err) {
      return {
        ok: false,
        provider: "cloudflare",
        messageId: null,
        fromAddress,
        error:
          err instanceof Error
            ? err.message
            : "Gagal menghubungi Cloudflare Mail Gateway.",
      };
    }
  }

  // 4. Dev Outbox Fallback (when no outbound provider is configured)
  return {
    ok: true,
    provider: "dev_outbox",
    messageId: `dev-${Date.now()}@helvetecha.tech`,
    fromAddress,
  };
}

export function buildOtpEmailContent(opts: {
  recipientName?: string;
  code: string;
  title: string;
  instruction: string;
  expiresMinutes: number;
}): { subject: string; text: string; html: string } {
  const greeting = opts.recipientName ? `Halo ${opts.recipientName},` : "Halo,";
  const subject = `[${opts.code}] ${opts.title} — Helvetecha Office`;
  const text = `${greeting}\n\n${opts.instruction}\n\nKode Verifikasi Anda: ${opts.code}\n\nKode ini berlaku selama ${opts.expiresMinutes} menit dan hanya dapat digunakan satu kali.\nJika Anda tidak merasa meminta kode ini, abaikan email ini.\n\n— PT Helvetecha Digital Solusi`;

  const html = `
<!DOCTYPE html>
<html lang="id">
  <body style="margin:0;padding:32px;background:#F4F4F2;font-family:Inter,Arial,sans-serif;color:#18181B;">
    <div style="max-width:520px;margin:0 auto;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:20px;padding:32px;">
      <p style="margin:0 0 18px;font-size:20px;font-weight:800;letter-spacing:-0.04em;color:#18181B;">
        helve<span style="color:#059669;">techa</span>. <span style="font-size:10px;font-family:monospace;letter-spacing:0.16em;color:#047857;background:#ECFDF5;padding:3px 8px;border-radius:999px;vertical-align:middle;">OFFICE</span>
      </p>
      <h1 style="margin:0 0 10px;font-size:20px;font-weight:700;color:#18181B;">${opts.title}</h1>
      <p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#52525B;">${greeting} ${opts.instruction}</p>
      <div style="background:#F7F7F5;border:1px solid #E4E4E7;border-radius:14px;padding:18px;text-align:center;margin-bottom:20px;">
        <span style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:0.28em;color:#059669;">${opts.code}</span>
      </div>
      <p style="margin:0;font-size:12px;line-height:1.6;color:#71717A;">
        Kode berlaku selama <strong>${opts.expiresMinutes} menit</strong> dan hanya dapat digunakan satu kali. Jangan bagikan kode ini kepada siapa pun.
      </p>
      <hr style="border:none;border-top:1px solid #F4F4F5;margin:24px 0 16px;" />
      <p style="margin:0;font-size:11px;color:#A1A1AA;">© ${new Date().getFullYear()} PT Helvetecha Digital Solusi · helvetecha.tech</p>
    </div>
  </body>
</html>`.trim();

  return { subject, text, html };
}
