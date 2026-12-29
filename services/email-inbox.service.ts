import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createStatelessServerClient } from "@/database/stateless";
import type {
  EmailTransportStatus,
  OfficeEmailFolder,
  OfficeEmailMessage,
} from "@/domain/types";
import {
  deleteOfficeEmail,
  listOfficeEmails,
  recordSystemEmail,
  updateOfficeEmail,
} from "@/repositories/email.repository";
import { appendActivityLog } from "@/repositories/team.repository";
import { formatAuditTimestamp } from "./auth.service";
import {
  getEmailTransportStatus,
  isValidEmailSyntax,
  sendTransactionalEmail,
} from "./email-transport.service";
import {
  hasHeaderInjection,
  logSecurityEvent,
  timingSafeStringEqual,
  verifyHmacWebhookSignature,
} from "./security.service";

export interface MailboxSnapshot {
  messages: OfficeEmailMessage[];
  unreadInboxCount: number;
  counts: {
    inbox: number;
    sent: number;
    starred: number;
    archived: number;
    trash: number;
  };
  transport: EmailTransportStatus;
}

export async function getOfficeMailbox(
  supabase: SupabaseClient,
  opts?: {
    folder?: OfficeEmailFolder | "starred" | "all";
    search?: string;
  }
): Promise<MailboxSnapshot> {
  const [filtered, allMessages] = await Promise.all([
    listOfficeEmails(supabase, opts),
    listOfficeEmails(supabase, { folder: "all", limit: 250 }),
  ]);

  const counts = {
    inbox: allMessages.filter((m) => m.folder === "inbox").length,
    sent: allMessages.filter((m) => m.folder === "sent").length,
    starred: allMessages.filter((m) => m.isStarred && m.folder !== "trash")
      .length,
    archived: allMessages.filter((m) => m.folder === "archived").length,
    trash: allMessages.filter((m) => m.folder === "trash").length,
  };

  const unreadInboxCount = allMessages.filter(
    (m) => m.folder === "inbox" && !m.isRead
  ).length;

  return {
    messages: filtered,
    unreadInboxCount,
    counts,
    transport: getEmailTransportStatus(),
  };
}

export async function sendOfficeEmailMessage(
  supabase: SupabaseClient,
  actor: { name: string; email: string },
  input: {
    to: string;
    subject: string;
    bodyText: string;
    inReplyTo?: string;
  }
) {
  const to = (input.to || "").trim().toLowerCase();
  const subject = (input.subject || "").trim();
  const bodyText = (input.bodyText || "").trim();

  if (!to || !isValidEmailSyntax(to) || hasHeaderInjection(to)) {
    return {
      ok: false as const,
      status: 400,
      error: "Alamat email tujuan tidak valid.",
    };
  }
  if (!subject || hasHeaderInjection(subject) || subject.length > 240) {
    return {
      ok: false as const,
      status: 400,
      error: "Subjek email wajib diisi dan tidak boleh mengandung karakter kontrol.",
    };
  }
  if (!bodyText || bodyText.length > 50_000) {
    return {
      ok: false as const,
      status: 400,
      error: "Isi pesan email wajib diisi (maksimal 50.000 karakter).",
    };
  }

  const escapedHtml = bodyText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");

  const sent = await sendTransactionalEmail({
    to,
    subject,
    text: bodyText,
    html: `<div style="font-family:Inter,Arial,sans-serif;font-size:14px;line-height:1.65;color:#18181B;">${escapedHtml}</div>`,
    replyTo: actor.email,
    inReplyTo: input.inReplyTo,
  });

  if (!sent.ok) {
    return {
      ok: false as const,
      status: 502,
      error: sent.error || "Gagal mengirim email keluar.",
    };
  }

  const id = `mail-sent-${crypto.randomUUID()}`;
  await recordSystemEmail(supabase, {
    id,
    folder: "sent",
    fromName: actor.name,
    fromEmail: sent.fromAddress,
    toEmail: to,
    subject,
    bodyText,
    bodyHtml: "",
    source: sent.provider === "dev_outbox" ? "dev_outbox" : "office_compose",
    messageId: sent.messageId,
    inReplyTo: input.inReplyTo ?? null,
    sentBy: actor.name,
  });

  await appendActivityLog(supabase, {
    id: `act-mail-${Date.now()}`,
    timestampLabel: formatAuditTimestamp(),
    actor: actor.name,
    module: "Email",
    summary: `Mengirim email "${subject}" ke ${to}`,
  });

  return {
    ok: true as const,
    status: 200,
    provider: sent.provider,
    messageId: sent.messageId,
  };
}

export async function ingestInboundWebhookEmail(input: {
  secret?: string | null;
  signatureHeader?: string | null;
  timestampHeader?: string | null;
  rawBody?: string;
  fromName?: string;
  fromEmail?: string;
  toEmail?: string;
  subject?: string;
  bodyText?: string;
  bodyHtml?: string;
  messageId?: string;
}) {
  const configuredSecret = process.env.EMAIL_INBOUND_SECRET?.trim();
  if (!configuredSecret) {
    return {
      ok: false as const,
      status: 401,
      error: "Inbound webhook secret belum dikonfigurasi.",
    };
  }

  let authorized = false;
  if (input.signatureHeader && input.timestampHeader && input.rawBody !== undefined) {
    const hmacCheck = verifyHmacWebhookSignature({
      rawBody: input.rawBody,
      signatureHeader: input.signatureHeader,
      timestampHeader: input.timestampHeader,
      secret: configuredSecret,
    });
    authorized = hmacCheck.valid;
  } else if (input.secret) {
    authorized = timingSafeStringEqual(input.secret, configuredSecret);
  }

  if (!authorized) {
    logSecurityEvent({
      event: "inbound_webhook_unauthorized",
      severity: "high",
      path: "/api/emails/inbound",
      detail: "Invalid inbound email webhook secret or HMAC signature",
    });
    return {
      ok: false as const,
      status: 401,
      error: "Inbound webhook secret tidak valid atau belum dikonfigurasi.",
    };
  }

  const fromEmail = (input.fromEmail || "").trim().toLowerCase();
  const toEmail = (input.toEmail || "support@helvetecha.tech").trim().toLowerCase();
  const subject = (input.subject || "(Tanpa Subjek)").trim();

  if (!fromEmail || !isValidEmailSyntax(fromEmail) || hasHeaderInjection(fromEmail)) {
    return { ok: false as const, status: 400, error: "fromEmail tidak valid." };
  }

  const supabase = createStatelessServerClient();
  if (!supabase) {
    return {
      ok: false as const,
      status: 500,
      error: "Supabase belum terkonfigurasi.",
    };
  }

  const id = `mail-in-${crypto.randomUUID()}`;
  await recordSystemEmail(supabase, {
    id,
    folder: "inbox",
    fromName: (input.fromName || fromEmail.split("@")[0] || "").trim(),
    fromEmail,
    toEmail,
    subject,
    bodyText: input.bodyText || "",
    bodyHtml: input.bodyHtml || "",
    source: "cloudflare_inbound",
    messageId: input.messageId ?? null,
  });

  return { ok: true as const, status: 200, id };
}

export async function patchOfficeEmailMessage(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<{
    folder: OfficeEmailFolder;
    isRead: boolean;
    isStarred: boolean;
  }>
) {
  const dbPatch: Partial<{
    folder: OfficeEmailFolder;
    is_read: boolean;
    is_starred: boolean;
  }> = {};

  if (patch.folder !== undefined) dbPatch.folder = patch.folder;
  if (patch.isRead !== undefined) dbPatch.is_read = patch.isRead;
  if (patch.isStarred !== undefined) dbPatch.is_starred = patch.isStarred;

  return updateOfficeEmail(supabase, id, dbPatch);
}

export async function removeOfficeEmailMessage(
  supabase: SupabaseClient,
  id: string
) {
  await deleteOfficeEmail(supabase, id);
}
