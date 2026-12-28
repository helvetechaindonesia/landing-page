import type { SupabaseClient } from "@supabase/supabase-js";
import { DB_TABLES } from "@/database/tables";
import type { OfficeEmailFolder, OfficeEmailMessage } from "@/domain/types";

interface EmailRow {
  id: string;
  folder: string;
  from_name: string;
  from_email: string;
  to_email: string;
  subject: string;
  body_text: string;
  body_html: string;
  is_read: boolean;
  is_starred: boolean;
  source: string;
  message_id: string | null;
  in_reply_to: string | null;
  sent_by: string | null;
  created_at: string;
}

function mapEmailRow(row: EmailRow): OfficeEmailMessage {
  return {
    id: row.id,
    folder: (row.folder as OfficeEmailFolder) || "inbox",
    fromName: row.from_name || "",
    fromEmail: row.from_email,
    toEmail: row.to_email,
    subject: row.subject,
    bodyText: row.body_text || "",
    bodyHtml: row.body_html || "",
    isRead: Boolean(row.is_read),
    isStarred: Boolean(row.is_starred),
    source: row.source || "office_compose",
    messageId: row.message_id,
    inReplyTo: row.in_reply_to,
    sentBy: row.sent_by,
    createdAt: row.created_at,
  };
}

export async function listOfficeEmails(
  supabase: SupabaseClient,
  opts?: {
    folder?: OfficeEmailFolder | "starred" | "all";
    search?: string;
    limit?: number;
  }
): Promise<OfficeEmailMessage[]> {
  let query = supabase
    .from(DB_TABLES.OFFICE_EMAILS)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(opts?.limit ?? 100);

  if (opts?.folder === "starred") {
    query = query.eq("is_starred", true).neq("folder", "trash");
  } else if (opts?.folder && opts.folder !== "all") {
    query = query.eq("folder", opts.folder);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  let mapped = (data as EmailRow[]).map(mapEmailRow);

  if (opts?.search?.trim()) {
    const q = opts.search.trim().toLowerCase();
    mapped = mapped.filter(
      (m) =>
        m.subject.toLowerCase().includes(q) ||
        m.fromEmail.toLowerCase().includes(q) ||
        m.fromName.toLowerCase().includes(q) ||
        m.toEmail.toLowerCase().includes(q) ||
        m.bodyText.toLowerCase().includes(q)
    );
  }

  return mapped;
}

export async function recordSystemEmail(
  supabase: SupabaseClient,
  input: {
    id: string;
    folder: OfficeEmailFolder;
    fromName: string;
    fromEmail: string;
    toEmail: string;
    subject: string;
    bodyText: string;
    bodyHtml?: string;
    source: string;
    messageId?: string | null;
    inReplyTo?: string | null;
    sentBy?: string | null;
  }
): Promise<void> {
  const { error } = await supabase.rpc("record_system_email", {
    p_id: input.id,
    p_folder: input.folder,
    p_from_name: input.fromName,
    p_from_email: input.fromEmail,
    p_to_email: input.toEmail,
    p_subject: input.subject,
    p_body_text: input.bodyText,
    p_body_html: input.bodyHtml ?? "",
    p_source: input.source,
    p_message_id: input.messageId ?? null,
    p_in_reply_to: input.inReplyTo ?? null,
    p_sent_by: input.sentBy ?? null,
  });

  if (error) {
    throw new Error(`Gagal mencatat email ke basis data: ${error.message}`);
  }
}

export async function updateOfficeEmail(
  supabase: SupabaseClient,
  id: string,
  patch: Partial<{
    folder: OfficeEmailFolder;
    is_read: boolean;
    is_starred: boolean;
  }>
): Promise<OfficeEmailMessage | null> {
  const { data, error } = await supabase
    .from(DB_TABLES.OFFICE_EMAILS)
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error || !data) return null;
  return mapEmailRow(data as EmailRow);
}

export async function deleteOfficeEmail(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase
    .from(DB_TABLES.OFFICE_EMAILS)
    .delete()
    .eq("id", id);

  if (error) {
    throw new Error(`Gagal menghapus email: ${error.message}`);
  }
}
